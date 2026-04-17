from main import run_demo
from traffic_routing import SmartCityTrafficModel, Edge
edges = [Edge(0, 1, capacity=600, free_flow_time=3.0),Edge(0, 2, capacity=500, free_flow_time=4.0),Edge(1, 2, capacity=400, free_flow_time=2.0),Edge(1, 3, capacity=550, free_flow_time=3.0),Edge(2, 3, capacity=500, free_flow_time=2.5),Edge(2, 4, capacity=450, free_flow_time=3.5),Edge(3, 4, capacity=600, free_flow_time=2.0),Edge(3, 5, capacity=650, free_flow_time=3.0),Edge(4, 5, capacity=700, free_flow_time=2.5),Edge(1, 4, capacity=350, free_flow_time=4.0)]
net_supply = [900, 150, 100, -300, -350, -500]
model = SmartCityTrafficModel(node_count=6, edges=edges)
try:
    result = model.solve(net_supply, alpha=120.0, beta=0.1, solver="projected_gauss_seidel")
    print("Success with beta=0.1")
    for fl in result.flows:
        print(f"Flow: {fl:.2f}")
except Exception as e:
    print(e)
