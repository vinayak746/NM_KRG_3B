import math

def newton_method(f, f_prime, x0, tolerance=1e-6, max_iterations=100):
    x = x0
    for i in range(max_iterations):
        fx = f(x)
        fpx = f_prime(x)
        
        if abs(fpx) < 1e-12:
            print("Derivative too small, convergence failed")
            return None
        
        x_new = x - fx / fpx
        
        print(f"Iteration {i+1}: x = {x_new:.10f}, f(x) = {f(x_new):.10e}")
        
        if abs(x_new - x) < tolerance:
            print(f"\nConverged in {i+1} iterations")
            return x_new
        
        x = x_new
    
    print(f"Max iterations ({max_iterations}) reached")
    return x

# Solve: x^3 - 2x - 5 = 0
def f(x):
    return x**3 - 2*x - 5

def f_prime(x):
    return 3*x**2 - 2

# Initial guess
x0 = 2.0

print("Solving: x^3 - 2x - 5 = 0")
print("=" * 50)
root = newton_method(f, f_prime, x0)

if root is not None:
    print(f"\nRoot: {root:.10f}")
    print(f"Verification: f({root:.10f}) = {f(root):.10e}")
