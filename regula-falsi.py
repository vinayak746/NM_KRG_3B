# Regular Falsi (False Position) Method
import math

def f(x):
    # Define the function here
    return math.cos(x) - x * math.exp(x)


def regular_falsi(a, b, tol=1e-6, max_iter=100):
    # Check if initial guess is valid
    if f(a) * f(b) >= 0:
        print("Invalid initial interval")
        return None

    print("Iter\t a\t\t b\t\t c\t\t f(c)")

    for i in range(1, max_iter + 1):
        # False position formula
        c = (a * f(b) - b * f(a)) / (f(b) - f(a))

        print(f"{i}\t {a:.6f}\t {b:.6f}\t {c:.6f}\t {f(c):.6f}")

        # Check stopping condition
        if abs(f(c)) < tol:
            print("\nRoot found:", c)
            return c

        # Update interval
        if f(a) * f(c) < 0:
            b = c
        else:
            a = c

    print("\nApproximate root after max iterations:", c)
    return c


# Example usage
regular_falsi(0, 3)