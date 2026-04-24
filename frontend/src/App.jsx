import React, { useState } from 'react';
import axios from 'axios';
import { 
  Network, 
  RefreshCcw, 
  AlertTriangle, 
  CheckCircle2, 
  AlertCircle,
  FolderTree,
  XCircle,
  Hash
} from 'lucide-react';

function App() {
  const [graphPayload, setGraphPayload] = useState('');
  const [hierarchyInsights, setHierarchyInsights] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [interfaceError, setInterfaceError] = useState(null);

  const triggerAnalysis = async (e) => {
    e.preventDefault();
    setInterfaceError(null);
    setHierarchyInsights(null);

    let parsedPayload;
    try {
      const trimmedInput = graphPayload.trim();
      parsedPayload = JSON.parse(trimmedInput);
      
      console.log('Attempting to send:', parsedPayload);
      
      if (!parsedPayload.data || !Array.isArray(parsedPayload.data)) {
        throw new Error("JSON must contain a 'data' array.");
      }
    } catch (err) {
      setInterfaceError("Invalid JSON format. Please ensure your input matches: { \"data\": [\"A->B\"] }");
      return;
    }

    setIsProcessing(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/bfhl';
      const apiResponse = await axios.post(apiUrl, parsedPayload);
      
      console.log('Response from server:', apiResponse.data);
      
      setHierarchyInsights(apiResponse.data);
    } catch (err) {
      setInterfaceError(err.response?.data?.message || err.message || "API Request failed.");
    } finally {
      setIsProcessing(false);
    }
  };

  const renderHierarchyBranch = (nodeKey, hierarchyTree, currentDepth = 0) => {
    const branchChildren = hierarchyTree[nodeKey] || [];
    return (
      <div key={nodeKey} className="ml-4 mt-2">
        <div className="flex items-center space-x-2 text-slate-700">
          <div className="w-4 h-px bg-slate-300 inline-block"></div>
          <span className="font-semibold bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded text-sm">
            {nodeKey}
          </span>
        </div>
        {branchChildren.length > 0 && (
          <div className="border-l border-slate-200 ml-2 pl-2">
            {branchChildren.map(childNode => renderHierarchyBranch(childNode, hierarchyTree, currentDepth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <header className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Network className="text-white w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold text-slate-800">SRM Full Stack Dashboard</h1>
          </div>
          <div className="mt-4 sm:mt-0 flex flex-col sm:flex-row sm:space-x-6 text-sm text-slate-600">
            <span className="flex items-center"><CheckCircle2 className="w-4 h-4 mr-1 text-green-500" /> Name: <strong className="ml-1 text-slate-800">Banu Prasad</strong></span>
            <span className="flex items-center"><Hash className="w-4 h-4 mr-1 text-indigo-500" /> Roll No: <strong className="ml-1 text-slate-800">RA2311004020127</strong></span>
            <span className="flex items-center"><AlertCircle className="w-4 h-4 mr-1 text-orange-500" /> Email: <strong className="ml-1 text-slate-800">rp2261@srmist.edu.in</strong></span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {interfaceError && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md shadow-sm flex items-start animate-fade-in">
            <XCircle className="w-5 h-5 text-red-500 mt-0.5 mr-3 flex-shrink-0" />
            <div className="flex-1 text-red-700 text-sm font-medium">{interfaceError}</div>
            <button onClick={() => setInterfaceError(null)} className="text-red-400 hover:text-red-600">×</button>
          </div>
        )}

        <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
            <RefreshCcw className="w-5 h-5 mr-2 text-indigo-500" /> System Input
          </h2>
          <form onSubmit={triggerAnalysis}>
            <div className="mb-4">
              <label htmlFor="jsonPayloadInput" className="block text-sm font-medium text-slate-600 mb-2">
                Graph Payload (JSON)
              </label>
              <textarea
                id="jsonPayloadInput"
                rows="4"
                className="w-full font-mono text-sm p-4 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors shadow-inner bg-slate-50"
                placeholder='{ "data": ["A->B", "B->C", "X->Y"] }'
                value={graphPayload}
                onChange={(e) => setGraphPayload(e.target.value)}
              />
            </div>
            <button
              type="submit"
              disabled={isProcessing}
              className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 px-6 rounded-lg shadow-md hover:shadow-lg transition-all flex items-center justify-center disabled:opacity-70"
            >
              {isProcessing ? (
                <><RefreshCcw className="w-5 h-5 mr-2 animate-spin" /> Analyzing...</>
              ) : (
                'Submit Payload'
              )}
            </button>
          </form>
        </section>

        {hierarchyInsights && (
          <section className="space-y-6 animate-fade-in-up">
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center space-x-4 border-l-4 border-l-indigo-500">
                <div className="p-3 bg-indigo-50 rounded-full">
                  <FolderTree className="w-8 h-8 text-indigo-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500">Total Trees (Non-Cyclic)</p>
                  <p className="text-3xl font-bold text-slate-800">{hierarchyInsights.summary?.total_trees || 0}</p>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center space-x-4 border-l-4 border-l-orange-500">
                <div className="p-3 bg-orange-50 rounded-full">
                  <RefreshCcw className="w-8 h-8 text-orange-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500">Total Cycles</p>
                  <p className="text-3xl font-bold text-slate-800">{hierarchyInsights.summary?.total_cycles || 0}</p>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex items-center space-x-4 border-l-4 border-l-emerald-500">
                <div className="p-3 bg-emerald-50 rounded-full">
                  <Network className="w-8 h-8 text-emerald-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500">Largest Tree Root</p>
                  <p className="text-3xl font-bold text-slate-800">{hierarchyInsights.summary?.largest_tree_root || "N/A"}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
                <div className="bg-slate-100/50 border-b border-slate-200 p-4">
                  <h3 className="font-bold text-slate-800 flex items-center">
                    <FolderTree className="w-5 h-5 mr-2 text-indigo-500" />
                    Structure Viewer
                  </h3>
                </div>
                <div className="p-6 flex-1 overflow-auto bg-slate-50/50">
                  {hierarchyInsights.hierarchies?.length > 0 ? (
                    <div className="space-y-6">
                      {hierarchyInsights.hierarchies.map((groupStruct, idx) => (
                        <div key={idx} className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
                          {groupStruct.has_cycle ? (
                            <div className="flex items-center text-orange-600 bg-orange-50 p-3 rounded-md border border-orange-100">
                              <AlertTriangle className="w-5 h-5 mr-2" />
                              <span className="font-medium">Cyclic Dependency Detected - Branch rendering skipped per schema rules.</span>
                            </div>
                          ) : (
                            <div>
                              <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-2">
                                <span className="font-semibold text-slate-700">Root Node: <span className="text-indigo-600">{groupStruct.root}</span></span>
                                <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-2 py-1 rounded-full">Depth Layer: {groupStruct.depth}</span>
                              </div>
                              <div className="font-mono text-sm overflow-x-auto pb-2">
                                {renderHierarchyBranch(groupStruct.root, groupStruct.tree)}
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center text-slate-500 py-8">No structural data acquired.</div>
                  )}
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                   <div className="bg-red-50/50 border-b border-red-100 p-4">
                    <h3 className="font-bold text-red-800 flex items-center">
                      <XCircle className="w-5 h-5 mr-2 text-red-500" />
                      Syntax Anomalies
                    </h3>
                  </div>
                  <div className="p-4 bg-slate-50/30">
                    {hierarchyInsights.invalid_entries?.length > 0 ? (
                      <ul className="space-y-2">
                        {hierarchyInsights.invalid_entries.map((anomEntry, idx) => (
                          <li key={idx} className="font-mono text-sm bg-red-50 text-red-700 p-2 rounded border border-red-100">
                            {anomEntry}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-slate-500 italic">No syntax errors.</p>
                    )}
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                   <div className="bg-amber-50/50 border-b border-amber-100 p-4">
                    <h3 className="font-bold text-amber-800 flex items-center">
                      <AlertTriangle className="w-5 h-5 mr-2 text-amber-500" />
                      Redundant Edges
                    </h3>
                  </div>
                  <div className="p-4 bg-slate-50/30">
                    {hierarchyInsights.duplicate_edges?.length > 0 ? (
                      <ul className="space-y-2">
                        {hierarchyInsights.duplicate_edges.map((redundantEdge, idx) => (
                          <li key={idx} className="font-mono text-sm bg-amber-50 text-amber-700 p-2 rounded border border-amber-100">
                            {redundantEdge}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-slate-500 italic">No redundancies logged.</p>
                    )}
                  </div>
                </div>
              </div>

            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
