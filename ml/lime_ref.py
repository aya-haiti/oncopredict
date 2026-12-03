import json, sys, os, warnings; warnings.simplefilter('ignore')
import numpy as np
sys.path.insert(0, os.path.dirname(__file__)); from safe_load import load
from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from lime.lime_tabular import LimeTabularExplainer
B, FIX = sys.argv[1], sys.argv[2]
m = load(B+'/model.pkl'); sc = load(B+'/scaler.pkl')
d = load_breast_cancer(); X, y = d.data, d.target
Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
ex = LimeTabularExplainer(Xtr, feature_names=list(d.feature_names), class_names=['maligne','benigne'], random_state=0)
fx = json.load(open(FIX+'/reference.json'))
out = []
for r in fx['shapRefs']:
    x = np.array(r['x'])
    e = ex.explain_instance(x, lambda Z: m.predict_proba(sc.transform(Z)), labels=(0,), num_features=10, num_samples=40000)
    out.append({'name': r['name'], 'terms': [[int(j), float(w)] for j, w in e.as_map()[0]], 'score': float(e.score)})
fx['limeRefs'] = out
json.dump(fx, open(FIX+'/reference.json','w'))
for o in out: print(o['name'], [t[0] for t in o['terms']])
