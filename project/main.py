from __future__ import annotations

from traffic_routing import Edge, SmartCityTrafficModel


def run_demo() -> None:
    # Example smart-city directed road network (6 junctions, 10 roads)
    edges = [
        Edge(0, 1, capacity=600, free_flow_time=3.0),
        Edge(0, 2, capacity=500, free_flow_time=4.0),
        Edge(1, 2, capacity=400, free_flow_time=2.0),
        Edge(1, 3, capacity=550, free_flow_time=3.0),
        Edge(2, 3, capacity=500, free_flow_time=2.5),
        Edge(2, 4, capacity=450, free_flow_time=3.5),
        Edge(3, 4, capacity=600, free_flow_time=2.0),
        Edge(3, 5, capacity=650, free_flow_time=3.0),
        Edge(4, 5, capacity=700, free_flow_time=2.5),
        Edge(1, 4, capacity=350, free_flow_time=4.0),
    ]

    # Net demand at each node (vehicles/hour).
    # Positive = source, negative = sink. Sum must be 0.
    net_supply = [900, 150, 100, -300, -350, -500]

    model = SmartCityTrafficModel(node_count=6, edges=edges)

    result = model.solve(
        net_supply=net_supply,
        alpha=120.0,
        beta=0.1,
        solver="projected_gauss_seidel",
    )

    print("=" * 72)
    print("SMART CITY TRAFFIC ROUTING SIMULATION (Numerical Methods)")
    print("=" * 72)
    print("System solved: (B^T B + alpha*W + beta*I) x = B^T s")
    print(f"Number of nodes: {model.node_count}")
    print(f"Number of roads (unknown flows): {len(edges)}\n")

    print("Solved road flows and congestion:")
    print("Idx | Road (u->v) | Flow (veh/h) | Capacity | v/c ratio | Travel time")
    print("-" * 72)
    for i, (edge, flow, ratio, time) in enumerate(
        zip(edges, result.flows, result.edge_congestion, result.edge_travel_time)
    ):
        print(
            f"{i:>3} | {edge.start}->{edge.end:>1}       |"
            f" {flow:>11.3f} | {edge.capacity:>8.1f} |"
            f" {ratio:>8.4f} | {time:>10.4f}"
        )

    print("-" * 72)
    print(
        "Total system travel time (veh*min/h approximation): "
        f"{result.total_system_travel_time:.4f}"
    )
    print("=" * 72)


if __name__ == "__main__":
    run_demo()
