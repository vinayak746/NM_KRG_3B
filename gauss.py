
import numpy as np


A = np.array([
	[1, 1, 1, 1],
	[2, -1, 3, 2],
	[3, 2, -1, 1],
	[4, -1, 2, 3]
], dtype=float)
b = np.array([10, 15, 10, 20], dtype=float)

def gauss_elimination(A, b):
	n = len(b)
	
	for i in range(n):
		
		max_row = np.argmax(abs(A[i:, i])) + i
		if i != max_row:
			A[[i, max_row]] = A[[max_row, i]]
			b[[i, max_row]] = b[[max_row, i]]
		for j in range(i+1, n):
			factor = A[j][i] / A[i][i]
			A[j, i:] = A[j, i:] - factor * A[i, i:]
			b[j] = b[j] - factor * b[i]
	
	x = np.zeros(n)
	for i in range(n-1, -1, -1):
		x[i] = (b[i] - np.dot(A[i, i+1:], x[i+1:])) / A[i, i]
	return x

if __name__ == "__main__":
	solution = gauss_elimination(A.copy(), b.copy())
	print("Solution:")
	print(f"x = {solution[0]:.4f}")
	print(f"y = {solution[1]:.4f}")
	print(f"z = {solution[2]:.4f}")
	print(f"w = {solution[3]:.4f}")
