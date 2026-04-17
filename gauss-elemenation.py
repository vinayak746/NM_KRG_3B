import numpy as np

A = np.array([[2, 1, -1],
              [-3, -1, 2],
              [-2, 1, 2]])

b = np.array([8, -11, -3])

x = np.linalg.solve(A, b)
print("Solution:", x)
import numpy as np

A = np.array([
    [1, 1, 1, 1],
    [2, -1, 3, 2],
    [3, 2, -1, 1],
    [4, -1, 2, 2]
], dtype=float)

B = np.array([10, 15, 10, 20], dtype=float)

# Inbuilt solver
solution = np.linalg.solve(A, B)

print("Solution using NumPy inbuilt:")
for i in range(len(solution)):
    print(f"x{i+1} =", round(solution[i],4))