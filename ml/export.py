"""Exporte les paramètres du modèle OncoPredict (VotingClassifier LR+SVM+KNN) et
les données dérivées du projet en JSON pour l'application web.
Toutes les valeurs proviennent des fichiers .pkl du projet ou sont recalculées
à partir du jeu de données public WDBC (sklearn.datasets.load_breast_cancer)."""
import json, sys, os, warnings
warnings.simplefilter('ignore')
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from safe_load import load
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.metrics import (accuracy_score, f1_score, precision_score, recall_score,
                             confusion_matrix, roc_auc_score, roc_curve)

B = sys.argv[1]            # dossier backend du projet
OUT = sys.argv[2]          # dossier src/data
FIX = sys.argv[3]          # dossier fixtures de test
m = load(B + '/model.pkl'); sc = load(B + '/scaler.pkl')
scores = load(B + '/model_scores.pkl'); info = load(B + '/dataset_info.pkl')
features = [str(f) for f in load(B + '/features.pkl')]
d = load_breast_cancer(); X, y = d.data, d.target
assert [str(f) for f in d.feature_names] == features
idx = np.arange(len(y))
Xtr, Xte, ytr, yte, itr, ite = train_test_split(X, y, idx, test_size=0.2, random_state=42, stratify=y)
assert np.allclose(sc.mean_, Xtr.mean(0))
Ste = sc.transform(Xte)
lr, svm, knn = m.estimators_
r = lambda a, n=10: [round(float(v), n) for v in np.ravel(a)]

model = {
  'features': features,
  'classes': {'0': 'maligne', '1': 'benigne'},
  'scaler': {'mean': r(sc.mean_, 12), 'scale': r(sc.scale_, 12)},
  'lr': {'coef': r(lr.coef_[0], 12), 'intercept': float(lr.intercept_[0])},
  'svm': {'gamma': float(svm._gamma), 'supportVectors': [r(v, 12) for v in svm.support_vectors_],
          'dualCoef': r(svm.dual_coef_[0], 12), 'intercept': float(svm.intercept_[0]),
          'probA': float(svm.probA_[0]), 'probB': float(svm.probB_[0])},
  'knn': {'k': int(knn.n_neighbors), 'metric': knn.metric, 'weights': knn.weights,
          'X': [r(v, 10) for v in knn._fit_X], 'y': [int(v) for v in knn._y]},
  'voting': 'soft', 'weights': None,
}
assert np.allclose(knn._fit_X, sc.transform(Xtr))
json.dump(model, open(OUT + '/model.json', 'w'), separators=(',', ':'))

# Exemples : observations du jeu de test (non vues à l'entraînement), bien classées
pv = m.predict_proba(Ste)
def pick(cls):
    cand = [i for i in range(len(yte)) if yte[i] == cls and pv[i, cls] > 0.9]
    i = cand[0]
    return {'datasetIndex': int(ite[i]), 'trueClass': 'maligne' if cls == 0 else 'benigne',
            'values': r(Xte[i], 8)}
examples = {'benigne': pick(1), 'maligne': pick(0)}

# Métriques
def full(est, name):
    p = est.predict(Ste); pr = est.predict_proba(Ste)
    cm = confusion_matrix(yte, p, labels=[0, 1])   # lignes = réel (0 maligne,1 bénigne)
    fpr, tpr, _ = roc_curve(yte, pr[:, 0], pos_label=0)
    return {'name': name,
      'accuracy': accuracy_score(yte, p), 'f1Benigne': f1_score(yte, p, pos_label=1),
      'precisionBenigne': precision_score(yte, p, pos_label=1), 'recallBenigne': recall_score(yte, p, pos_label=1),
      'precisionMaligne': precision_score(yte, p, pos_label=0), 'recallMaligne': recall_score(yte, p, pos_label=0),
      'f1Maligne': f1_score(yte, p, pos_label=0),
      'auc': roc_auc_score(yte, pr[:, 1]), 'confusion': cm.tolist(),
      'roc': [[round(float(a), 4), round(float(b), 4)] for a, b in zip(fpr, tpr)]}
detailed = {'Régression logistique': full(lr, 'Régression logistique'), 'SVM': full(svm, 'SVM'),
            'KNN': full(knn, 'KNN'), 'Voting Ensemble': full(m, 'Voting Ensemble')}
projMap = {'Regression Logistique': 'Régression logistique', 'SVM': 'SVM', 'KNN': 'KNN',
           'Random Forest': 'Random Forest', 'XGBoost': 'XGBoost', 'Voting Ensemble': 'Voting Ensemble'}
models = []
for k, v in scores.items():
    n = projMap[k]; e = {'name': n, 'accuracy': v['acc'], 'f1': v['f1'], 'detailed': n in detailed}
    if n in detailed:
        assert abs(detailed[n]['accuracy'] - v['acc']) < 1e-12 and abs(detailed[n]['f1Benigne'] - v['f1']) < 1e-12
        e.update(detailed[n])
    models.append(e)
perf = {'testSize': int(len(yte)), 'trainSize': int(len(ytr)),
        'testMaligne': int((yte == 0).sum()), 'testBenigne': int((yte == 1).sum()),
        'split': 'train_test_split(test_size=0.2, stratify=y, random_state=42)', 'models': models}

# EDA
corr = {f: float(abs(np.corrcoef(X[:, j], 1 - y)[0, 1])) for j, f in enumerate(features)}
for f, v in info['correlations'].items():
    assert abs(corr[f] - v) < 1e-9
byclass = []
for j, f in enumerate(features):
    a, b = X[y == 0, j], X[y == 1, j]
    lo, hi = float(X[:, j].min()), float(X[:, j].max())
    edges = np.linspace(lo, hi, 21)
    byclass.append({'feature': f, 'min': lo, 'max': hi,
        'maligne': {'mean': float(a.mean()), 'median': float(np.median(a)), 'std': float(a.std())},
        'benigne': {'mean': float(b.mean()), 'median': float(np.median(b)), 'std': float(b.std())},
        'hist': {'edges': r(edges, 6), 'maligne': np.histogram(a, edges)[0].tolist(),
                 'benigne': np.histogram(b, edges)[0].tolist()}})
eda = {'total': int(info['total']), 'maligne': int(info['maligne']), 'benigne': int(info['benigne']),
       'nFeatures': int(info['features']),
       'rfImportances': {str(k): float(v) for k, v in info['feature_importances'].items()},
       'correlations': corr, 'features': byclass}

# Statistiques LIME (discrétisation en quartiles sur l'entraînement, comme lime_tabular)
lime = {'quartiles': [], 'binMeans': [], 'binStds': [], 'binMins': [], 'binMaxs': [], 'binFreqs': []}
for j in range(30):
    col = Xtr[:, j]; q = np.percentile(col, [25, 50, 75]); disc = np.searchsorted(q, col)
    lime['quartiles'].append(r(q, 10))
    mu, sd, fr = [], [], []
    for b in range(4):
        s = col[disc == b]
        mu.append(float(s.mean()) if len(s) else 0.0); sd.append((float(s.std()) if len(s) else 0.0) + 1e-11)
        fr.append(int((disc == b).sum()))
    vals = sorted(set(disc.tolist()))
    lime['binMeans'].append(mu); lime['binStds'].append(sd)
    lime['binMins'].append([float(col.min())] + q.tolist()); lime['binMaxs'].append(q.tolist() + [float(col.max())])
    lime['binFreqs'].append([f / len(col) for f in fr])

# Fond SHAP : k-means pondéré (10 centres) sur l'entraînement, comme shap.kmeans
import shap
bg = shap.kmeans(Xtr, 10)
shapbg = {'data': [r(v, 10) for v in bg.data], 'weights': r(bg.weights, 12)}

f_mal = lambda Z: m.predict_proba(sc.transform(Z))[:, 0]
expl = shap.KernelExplainer(f_mal, bg)
baseValue = float(expl.expected_value)
# Importance SHAP globale sur le jeu de test
sv = np.array(expl.shap_values(Xte, nsamples=2048, silent=True, l1_reg=False))
shapGlobal = {'meanAbs': r(np.abs(sv).mean(0), 8), 'baseValue': baseValue, 'n': int(len(Xte)),
              'nsamples': 2048}
batch = [{'id': f'WDBC-{int(ite[i])}', 'label': 'maligne' if yte[i] == 0 else 'benigne', 'values': r(Xte[i], 8)} for i in range(25)]
json.dump({'examples': examples, 'batchSample': batch, 'performance': perf, 'eda': eda, 'lime': lime,
           'shapBackground': shapbg, 'shapGlobal': shapGlobal}, open(OUT + '/project.json', 'w'),
          separators=(',', ':'))

# Fixtures de test : probabilités sklearn pour les 569 observations + SHAP de référence
allP = m.predict_proba(sc.transform(X)); S = sc.transform(X)
fx = {'X': [r(v, 10) for v in X],
      'vote': r(allP[:, 0], 15), 'lr': r(lr.predict_proba(S)[:, 0], 15),
      'svm': r(svm.predict_proba(S)[:, 0], 15), 'knn': r(knn.predict_proba(S)[:, 0], 15)}
refs = []
for key in ['benigne', 'maligne']:
    x = np.array(examples[key]['values'])
    refs.append({'name': key, 'x': x.tolist(), 'shap': r(expl.shap_values(x, nsamples=30000, silent=True, l1_reg=False), 10)})
for i in [3, 17, 40, 77]:
    refs.append({'name': f'test{i}', 'x': Xte[i].tolist(), 'shap': r(expl.shap_values(Xte[i], nsamples=30000, silent=True, l1_reg=False), 10)})
fx['shapRefs'] = refs; fx['baseValue'] = baseValue
json.dump(fx, open(FIX + '/reference.json', 'w'))
print('ok', examples['benigne']['datasetIndex'], examples['maligne']['datasetIndex'], baseValue)
