import math

def f(x):
    return 2*x - math.log10(x) - 7

a = 3
b = 4

if f(a) * f(b) > 0:
    print("Invalid interval")
else:
    for i in range(10):
        x = (a*f(b) - b*f(a)) / (f(b) - f(a))
        print("Iteration", i+1, "Root =", x)

        if f(x) == 0:
            break
        elif f(a) * f(x) < 0:
            b = x
        else:
            a = x