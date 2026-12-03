import sys, joblib, joblib.numpy_pickle as jnp, pickle
ALLOW = ('sklearn.', 'numpy', 'joblib.numpy_pickle', 'collections', 'builtins')
SAFE_BUILTINS = {'slice','list','dict','set','tuple','frozenset','int','float','str','bool','complex','bytearray','object','getattr'}
orig = jnp.NumpyUnpickler.find_class
def find_class(self, module, name):
    if module == 'builtins' and name not in SAFE_BUILTINS - {'getattr'}:
        raise pickle.UnpicklingError(f'blocked {module}.{name}')
    if not module.startswith(ALLOW):
        raise pickle.UnpicklingError(f'blocked {module}.{name}')
    return orig(self, module, name)
jnp.NumpyUnpickler.find_class = find_class
def load(p): return joblib.load(p)
