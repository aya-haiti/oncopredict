# OncoPredict — Classification du cancer du sein et explicabilité

Plateforme académique (projet de fin d’études) permettant de tester un modèle de classification
du cancer du sein entraîné sur le jeu public *Breast Cancer Wisconsin (Diagnostic)* et de comprendre
ses prédictions grâce à SHAP et LIME.

## Structure

```
web/   Application React + TypeScript (Vite), déployée en site statique sur Vercel
  src/lib/model.ts        Réimplémentation exacte du VotingClassifier (LR + SVM RBF + KNN)
  src/lib/kernelShap.ts   Kernel SHAP (fidèle à shap.KernelExplainer, sans régularisation L1)
  src/lib/lime.ts         LIME tabulaire (fidèle à lime_tabular, réglages par défaut)
  src/data/*.json         Paramètres du modèle et données dérivées, générés par ml/export.py
  tests/parity.test.ts    Tests de parité avec scikit-learn, shap et lime
ml/    Scripts Python d’export depuis les fichiers .pkl du projet initial
```

## Commandes

```
cd web
npm install
npm run dev        # serveur de développement
npm test           # tests de parité (modèle, SHAP, LIME)
npm run build      # build de production dans web/dist
```

Régénérer les données (Python 3, scikit-learn, shap, lime) :

```
python ml/export.py <dossier backend du projet initial> web/src/data web/tests/fixtures
python ml/lime_ref.py <dossier backend> web/tests/fixtures
```

## Vérifications

- Les scores du projet (exactitude 98,25 %, F1 98,61 % pour le Voting Ensemble) sont reproduits à
  l’identique avec `train_test_split(test_size=0.2, stratify=y, random_state=42)`.
- Les probabilités calculées dans le navigateur égalent celles de scikit-learn à 1e-9 près sur les 569 observations.
- Kernel SHAP et LIME sont comparés aux bibliothèques Python de référence (écarts du même ordre que leur bruit d’échantillonnage).

Les résultats sont des prédictions expérimentales et ne constituent pas un diagnostic médical.
