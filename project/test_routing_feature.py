import sys
import os
sys.path.append(os.path.abspath(os.path.dirname(__file__)))

from traffic_routing import SmartCityTrafficModel, Edge
from api import DEFAULT_EDGES

def test_routing():
    edges = [
        Edge(e.start, e.end, capacity=e.capacity, free_flow_time=e.free_flow_time)
        for e in DEFAULT_EDGES
    ]
    model = SmartCityTrafficModel(node_count=6, edges=edges)
    
    # Simple supply/demand
    net_supply = [1000.0, 0.0, 0.0, 0.0, 0.0, -1000.0]
    
    result = model.solve(
        net_supply=net_supply,
        alpha=120.0,
        beta=0.1,
        solver="projected_gauss_seidel",
        track_steps=False,
    )
    
    paths = model.get_k_shortest_paths(start_node=0, end_node=5, edge_travel_times=result.edge_travel_time, k=3)
    
    print(f"Computed travel times: {result.edge_travel_time}")
    print("Top 3 Paths from 0 to 5:")
    for i, path in enumerate(paths):
        print(f"Rank {i+1}: Cost {path['time']:.3f}, Path: {[n['node'] for n in path['path']]}")

if __name__ == '__main__':
    test_routing()
