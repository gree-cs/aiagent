import networkx as nx
from typing import List, Dict, Any

class KnowledgeGraph:
    """
    A lightweight, in-memory implementation of a Knowledge Graph
    to simulate GraphRAG capabilities.
    """
    def __init__(self):
        self.graph = nx.DiGraph()

    def add_entity(self, name: str, type: str, attributes: Dict[str, Any] = None):
        if attributes is None:
            attributes = {}
        self.graph.add_node(name, type=type, **attributes)

    def add_relation(self, source: str, target: str, relation: str):
        self.graph.add_edge(source, target, relation=relation)

    def search_related(self, entity_name: str, depth: int = 1) -> List[str]:
        """
        Returns a list of strings describing the entity and its neighbors.
        """
        if entity_name not in self.graph:
            return []

        results = []
        # Basic traversal
        neighbors = list(nx.bfs_tree(self.graph, entity_name, depth_limit=depth))

        for node in neighbors:
            attrs = self.graph.nodes[node]
            results.append(f"Entity: {node} (Type: {attrs.get('type', 'Unknown')})")

            # Get outgoing edges
            for _, target, data in self.graph.out_edges(node, data=True):
                results.append(f"  --[{data.get('relation')}]--> {target}")

        return results

    def get_summary(self) -> str:
        return f"Graph contains {self.graph.number_of_nodes()} entities and {self.graph.number_of_edges()} relations."
