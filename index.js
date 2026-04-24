const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

app.post('/bfhl', (req, res) => {
    const rawPayload = req.body.data;
    const graphPayload = rawPayload;

    if (!graphPayload || !Array.isArray(graphPayload)) {
        return res.status(400).json({ 
            is_success: false, 
            message: "Invalid input. Please provide an array of strings in the 'data' field." 
        });
    }

    const invalid_entries = [];
    const duplicate_edges = [];
    const edgeRegistry = new Set();
    const validatedEdges = [];

    const verifyEdgePattern = (str) => /^[A-Z]+->[A-Z]+$/.test(str);

    for (const edgeItem of graphPayload) {
        if (typeof edgeItem !== 'string') {
            invalid_entries.push(edgeItem);
            continue;
        }

        const isStructurallyValid = verifyEdgePattern(edgeItem);
        
        if (!isStructurallyValid) {
            invalid_entries.push(edgeItem);
        } else {
            if (edgeRegistry.has(edgeItem)) {
                duplicate_edges.push(edgeItem);
            } else {
                edgeRegistry.add(edgeItem);
                validatedEdges.push(edgeItem);
            }
        }
    }

    const networkMap = {};
    const ancestralMap = {};
    const globalNodesSet = new Set();
    const bilateralAdjList = {};

    const registerNode = (nodeIdentifier) => {
        globalNodesSet.add(nodeIdentifier);
        if (!networkMap[nodeIdentifier]) networkMap[nodeIdentifier] = [];
        if (!bilateralAdjList[nodeIdentifier]) bilateralAdjList[nodeIdentifier] = [];
    };

    for (const validEdge of validatedEdges) {
        const [sourceNode, targetNode] = validEdge.split('->');
        registerNode(sourceNode);
        registerNode(targetNode);

        if (ancestralMap[targetNode]) {
            continue;
        }
        
        ancestralMap[targetNode] = sourceNode;
        networkMap[sourceNode].push(targetNode);
        
        bilateralAdjList[sourceNode].push(targetNode);
        bilateralAdjList[targetNode].push(sourceNode);
    }

    const exploredNodes = new Set();
    const networkClusters = [];

    for (const node of globalNodesSet) {
        if (!exploredNodes.has(node)) {
            const currentCluster = new Set();
            const bfsQueue = [node];
            exploredNodes.add(node);
            
            while (bfsQueue.length > 0) {
                const current = bfsQueue.shift();
                currentCluster.add(current);
                for (const neighbor of bilateralAdjList[current]) {
                    if (!exploredNodes.has(neighbor)) {
                        exploredNodes.add(neighbor);
                        bfsQueue.push(neighbor);
                    }
                }
            }
            networkClusters.push(Array.from(currentCluster));
        }
    }

    const detectCycleDFS = (node, visitedSet, executionStack) => {
        if (executionStack.has(node)) return true;
        if (visitedSet.has(node)) return false;

        visitedSet.add(node);
        executionStack.add(node);

        for (const connectedNode of networkMap[node]) {
            if (detectCycleDFS(connectedNode, visitedSet, executionStack)) {
                return true;
            }
        }

        executionStack.delete(node);
        return false;
    };

    const calculateMaxDepth = (node) => {
        let maxSubDepth = 0;
        for (const connectedNode of networkMap[node]) {
            maxSubDepth = Math.max(maxSubDepth, calculateMaxDepth(connectedNode));
        }
        return 1 + maxSubDepth;
    };

    let total_trees = 0;
    let total_cycles = 0;
    let maximumTreeDepth = -1;
    let largest_tree_root = null;
    const processedTreeList = [];

    for (const clusterNodes of networkClusters) {
        const clusterRoots = clusterNodes.filter(n => !ancestralMap[n]);
        let startingPoints = clusterRoots;
        
        if (clusterRoots.length === 0 && clusterNodes.length > 0) {
            clusterNodes.sort();
            startingPoints = [clusterNodes[0]];
        }

        console.log(`Processing cluster component. Potential roots identified: ${startingPoints.join(', ') || 'None'}`);

        const nodesVisitedForCycle = new Set();
        const activeRecursionStack = new Set();
        let isClusterCyclic = false;

        for (const startPoint of startingPoints) {
            if (detectCycleDFS(startPoint, nodesVisitedForCycle, activeRecursionStack)) {
                isClusterCyclic = true;
                break;
            }
        }
        
        for (const singleNode of clusterNodes) {
            if (!nodesVisitedForCycle.has(singleNode)) {
                 if (detectCycleDFS(singleNode, nodesVisitedForCycle, activeRecursionStack)) {
                     isClusterCyclic = true;
                     break;
                 }
            }
        }

        const subTreeStructure = {};
        for (const clusterNode of clusterNodes) {
            if (networkMap[clusterNode] && networkMap[clusterNode].length > 0) {
                subTreeStructure[clusterNode] = networkMap[clusterNode];
            }
        }

        if (isClusterCyclic) {
            total_cycles++;
            
            processedTreeList.push({
                has_cycle: true,
                tree: {} 
            });
        } else {
            total_trees++;
            
            const clusterRoot = clusterRoots[0];
            const clusterDepth = calculateMaxDepth(clusterRoot);

            processedTreeList.push({
                has_cycle: false,
                root: clusterRoot,
                tree: subTreeStructure,
                depth: clusterDepth
            });

            if (clusterDepth > maximumTreeDepth || 
               (clusterDepth === maximumTreeDepth && (largest_tree_root === null || clusterRoot < largest_tree_root))) {
                maximumTreeDepth = clusterDepth;
                largest_tree_root = clusterRoot;
            }
        }
    }

    const hierarchyInsights = {
        total_trees,
        total_cycles,
        largest_tree_root: largest_tree_root || "N/A"
    };

    const finalResultPayload = {
        user_id: "banuprasad_26052005", 
        email_id: "rp2261@srmist.edu.in",
        college_roll_number: "RA2311004020127", 
        summary: hierarchyInsights,
        hierarchies: processedTreeList,
        invalid_entries,
        duplicate_edges
    };

    console.log(`Successfully mapped graph topology. Total valid trees: ${total_trees}, Cycles detected: ${total_cycles}`);
    return res.status(200).json(finalResultPayload);
});

app.get('/bfhl', (req, res) => {
    res.status(200).json({ operation_code: 1 });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
