import dagre from 'dagre';

const nodeWidth = 280; 
const nodeHeight = 150;

export const getLayoutedElements = (nodes, edges, direction = 'LR') => { // Default to Left-Right for roadmap
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));

  // Set the direction (LR = Left to Right, TB = Top to Bottom)
  dagreGraph.setGraph({
    rankdir: direction,
    align: 'DL', // Alignment for cleaner look
    nodesep: 100, // Horizontal separation
    ranksep: 120 // Vertical separation (layers)
  });

  nodes.forEach((node) => {
    // Dynamically adjust height if label is long (approximate)
    let dynamicHeight = nodeHeight;
    if (node.data && node.data.label && node.data.label.length > 30) {
      dynamicHeight = 80;
    }
    dagreGraph.setNode(node.id, { width: nodeWidth, height: dynamicHeight });
  });

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  const layoutedNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    return {
      ...node,
      targetPosition: direction === 'LR' ? 'left' : 'top',
      sourcePosition: direction === 'LR' ? 'right' : 'bottom',
      // Shifting to top-left to match React Flow's coordinate system, centering based on dagre
      position: {
        x: nodeWithPosition.x - nodeWidth / 2,
        y: nodeWithPosition.y - nodeHeight / 2, // Use standard height offset to keep centers aligned
      },
      style: {
        ...node.style,
        width: nodeWidth,
        textAlign: 'center',
      }
    };
  });

  return { nodes: layoutedNodes, edges };
};