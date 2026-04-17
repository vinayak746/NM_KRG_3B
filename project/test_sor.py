from traffic_routing import SmartCityTrafficModel, Edge
edges = [Edge(0, 1, capacity=600, free_flow_time=3.0),Edge(0, 2, capacity=500, free_flow_time=4.0),Edge(1, 2, capacity=400, free_flow_time=2.0),Edge(1, 3, capacity=550, free_flow_time=3.0),Edge(2, 3, capacity=500, free_flow_time=2.5),Edge(2, 4, capacity=450, free_flow_time=3.5),Edge(3, 4, capacity=600, free_flow_time=2.0),Edge(3, 5, capacity=650, free_flow_time=3.0),Edge(4, 5, capacity=700, free_flow_time=2.5),Edge(1, 4, capacity=350, free_flow_time=4.0)]
net_supply = [900, 150, 100, -300, -350, -500]
model = SmartCityTrafficModel(node_count=6, edges=edges)
b = model._incidence_matrix()
bt = model._transpose(b)
bt_b = model._matmul(bt, b)
w_diag = model._regularization_diagonal()
n = len(edges)
a = [[bt_b[i][j] for j in range(n)] for i in range(n)]
for i in range(n): a[i][i] += 120.0 * w_diag[i] + 1e-6
rhs = model._matvec(bt, net_supply)

x = [0.0]*n
omega = 1.95
for it in range(100000):
   prev = x[:]
   for i in range(n):
       s_left = sum(a[i][j]*x[j] for j in range(i))
       s_right= sum(a[i][j]*prev[j] for j in range(i+1, n))
       gs = (rhs[i] - s_left - s_right)/a[i][i]
       x[i] = (1-omega)*prev[i] + omega*gs
   err = max(abs(xi - pi) for xi, pi in zip(x, prev))
   if err < 1e-9:
       print("Converged at", it)
       break
