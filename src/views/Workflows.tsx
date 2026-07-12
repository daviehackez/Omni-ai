import React, { useState } from 'react';
import { 
  Plus, Play, Check, AlertTriangle, PlayCircle, Settings, Trash2, 
  GitPullRequest, ArrowRight, Save, Zap, HelpCircle, RefreshCw, Send, Sliders, Layers
} from 'lucide-react';

interface WorkflowNode {
  id: string;
  type: 'trigger' | 'action' | 'condition' | 'loop' | 'ai_decision';
  title: string;
  service: string;
  status: 'idle' | 'running' | 'success' | 'failed';
  config: Record<string, string>;
  x: number;
  y: number;
}

interface WorkflowConnection {
  fromId: string;
  toId: string;
}

export default function Workflows() {
  const [selectedWorkflow, setSelectedWorkflow] = useState<number | null>(null);
  const [workflows, setWorkflows] = useState([
    { 
      id: 1, 
      name: 'Daily Standup Summary', 
      trigger: 'Every weekday at 9:00 AM', 
      status: 'active',
      nodes: [
        { id: 'node-1', type: 'trigger', title: 'Schedule Trigger', service: 'Scheduler', status: 'idle', config: { schedule: '0 9 * * 1-5' }, x: 50, y: 150 },
        { id: 'node-2', type: 'ai_decision', title: 'Analyze GitHub Commits', service: 'Gemini AI', status: 'idle', config: { model: 'gemini-3.5-flash', task: 'Summarize commits' }, x: 280, y: 150 },
        { id: 'node-3', type: 'action', title: 'Generate PDF Report', service: 'Google Drive', status: 'idle', config: { folder: 'Standup-Summaries' }, x: 510, y: 80 },
        { id: 'node-4', type: 'action', title: 'Email Summary to Team', service: 'Gmail', status: 'idle', config: { to: 'team@company.com' }, x: 510, y: 220 },
      ] as WorkflowNode[],
      connections: [
        { fromId: 'node-1', toId: 'node-2' },
        { fromId: 'node-2', toId: 'node-3' },
        { fromId: 'node-2', toId: 'node-4' },
      ] as WorkflowConnection[]
    },
    { 
      id: 2, 
      name: 'Cloud DB Automated Backup', 
      trigger: 'Every Sunday', 
      status: 'active',
      nodes: [
        { id: 'node-1', type: 'trigger', title: 'Weekly Cron', service: 'Scheduler', status: 'idle', config: { schedule: '0 0 * * 0' }, x: 50, y: 150 },
        { id: 'node-2', type: 'action', title: 'Export Firestore Database', service: 'Firebase', status: 'idle', config: { collection: 'All' }, x: 280, y: 150 },
        { id: 'node-3', type: 'action', title: 'Store Backup in Drive', service: 'Google Drive', status: 'idle', config: { path: '/Backups' }, x: 510, y: 150 },
      ] as WorkflowNode[],
      connections: [
        { fromId: 'node-1', toId: 'node-2' },
        { fromId: 'node-2', toId: 'node-3' },
      ] as WorkflowConnection[]
    }
  ]);

  const [activeTab, setActiveTab] = useState<'all' | 'editor'>('all');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [simulationLogs, setSimulationLogs] = useState<string[]>([]);
  const [isSimulating, setIsSimulating] = useState(false);

  // Workflow Config (Retry Limit & Backoff Interval)
  const [retryLimit, setRetryLimit] = useState(3);
  const [retryInterval, setRetryInterval] = useState(2); // in seconds
  const [notifyOnFailure, setNotifyOnFailure] = useState(true);

  const handleEditWorkflow = (wfId: number) => {
    setSelectedWorkflow(wfId);
    setActiveTab('editor');
    setSimulationLogs([]);
  };

  const handleAddNode = (type: 'trigger' | 'action' | 'condition' | 'loop' | 'ai_decision', service: string, title: string) => {
    if (selectedWorkflow === null) return;
    
    const newNode: WorkflowNode = {
      id: `node-${Date.now()}`,
      type,
      title,
      service,
      status: 'idle',
      config: {},
      x: 300,
      y: 100 + Math.random() * 200
    };

    setWorkflows(prev => prev.map(wf => {
      if (wf.id === selectedWorkflow) {
        return {
          ...wf,
          nodes: [...wf.nodes, newNode]
        };
      }
      return wf;
    }));
    setSelectedNodeId(newNode.id);
  };

  const handleDeleteNode = (nodeId: string) => {
    if (selectedWorkflow === null) return;
    setWorkflows(prev => prev.map(wf => {
      if (wf.id === selectedWorkflow) {
        return {
          ...wf,
          nodes: wf.nodes.filter(n => n.id !== nodeId),
          connections: wf.connections.filter(c => c.fromId !== nodeId && c.toId !== nodeId)
        };
      }
      return wf;
    }));
    if (selectedNodeId === nodeId) setSelectedNodeId(null);
  };

  const handleNodeConfigChange = (key: string, val: string) => {
    if (selectedWorkflow === null || !selectedNodeId) return;
    setWorkflows(prev => prev.map(wf => {
      if (wf.id === selectedWorkflow) {
        return {
          ...wf,
          nodes: wf.nodes.map(n => {
            if (n.id === selectedNodeId) {
              return {
                ...n,
                config: { ...n.config, [key]: val }
              };
            }
            return n;
          })
        };
      }
      return wf;
    }));
  };

  const currentWf = workflows.find(wf => wf.id === selectedWorkflow);
  const selectedNode = currentWf?.nodes.find(n => n.id === selectedNodeId);

  const runSimulation = async () => {
    if (!currentWf) return;
    setIsSimulating(true);
    setSimulationLogs(['[Simulation Started] Initializing workflow pipeline...']);

    // Reset status of all nodes to idle
    setWorkflows(prev => prev.map(wf => {
      if (wf.id === currentWf.id) {
        return {
          ...wf,
          nodes: wf.nodes.map(n => ({ ...n, status: 'idle' as const }))
        };
      }
      return wf;
    }));

    // Perform BFS/DFS step traversal simulating retry logic and error recovery
    const queue = [...currentWf.nodes];
    
    for (const node of queue) {
      // Mark current running
      setWorkflows(prev => prev.map(wf => {
        if (wf.id === currentWf.id) {
          return {
            ...wf,
            nodes: wf.nodes.map(n => n.id === node.id ? { ...n, status: 'running' as const } : n)
          };
        }
        return wf;
      }));
      setSimulationLogs(prev => [...prev, `[Processing] Node: ${node.title} (${node.service})...`]);

      await new Promise(resolve => setTimeout(resolve, 1000));

      // Simulate step results with transient fail + retry
      let attempt = 1;
      let nodeSuccess = false;
      
      // Let's induce a retry condition specifically on Google Drive standup summarization to show exponential backoff!
      const shouldFailAndRetry = node.service === 'Google Drive' || (node.service === 'Firebase' && Math.random() > 0.5);

      if (shouldFailAndRetry) {
        while (attempt <= retryLimit && !nodeSuccess) {
          setSimulationLogs(prev => [...prev, `⚠️ [Error] ${node.title} failed to authenticate token.`]);
          
          if (attempt < retryLimit) {
            const delayTime = retryInterval * Math.pow(2, attempt - 1);
            setSimulationLogs(prev => [...prev, `🔄 Exponential backoff active: Retrying in ${delayTime}s (Attempt ${attempt + 1}/${retryLimit})...`]);
            
            setWorkflows(prev => prev.map(wf => {
              if (wf.id === currentWf.id) {
                return {
                  ...wf,
                  nodes: wf.nodes.map(n => n.id === node.id ? { ...n, status: 'running' as const } : n)
                };
              }
              return wf;
            }));

            await new Promise(resolve => setTimeout(resolve, delayTime * 500)); // slightly scaled down for interactive speed
            attempt++;
          } else {
            setSimulationLogs(prev => [...prev, `🚨 [Fatal] ${node.title} persistent failure after ${retryLimit} retries.`]);
            if (notifyOnFailure) {
              setSimulationLogs(prev => [...prev, `📧 [Notification] Success alert sent to administrator: davekumi@gmail.com`]);
            }
            break;
          }
        }
        
        // Final status mapping
        nodeSuccess = attempt <= retryLimit;
      } else {
        nodeSuccess = true;
      }

      setWorkflows(prev => prev.map(wf => {
        if (wf.id === currentWf.id) {
          return {
            ...wf,
            nodes: wf.nodes.map(n => n.id === node.id ? { ...n, status: nodeSuccess ? 'success' as const : 'failed' as const } : n)
          };
        }
        return wf;
      }));

      if (nodeSuccess) {
        setSimulationLogs(prev => [...prev, `✅ [Success] Node completed successfully: ${node.title}`]);
      } else {
        setSimulationLogs(prev => [...prev, `❌ [Failure] Workflow sequence halted due to node error.`]);
        break;
      }
    }

    setIsSimulating(false);
  };

  const handleCreateNewWorkflow = () => {
    const newId = workflows.length + 1;
    const newWf = {
      id: newId,
      name: `New Workflow ${newId}`,
      trigger: 'Manual execution',
      status: 'active',
      nodes: [
        { id: 'node-1', type: 'trigger', title: 'Webhook Trigger', service: 'Webhook', status: 'idle', config: {}, x: 50, y: 150 }
      ] as WorkflowNode[],
      connections: [] as WorkflowConnection[]
    };
    setWorkflows(prev => [...prev, newWf]);
    setSelectedWorkflow(newId);
    setActiveTab('editor');
  };

  return (
    <div className="flex flex-col h-screen max-w-6xl mx-auto w-full bg-slate-950 p-6 space-y-6 text-slate-100">
      <header className="bg-slate-900 border border-slate-800 rounded-2xl flex items-center p-6 justify-between shrink-0">
        <div className="flex items-center gap-4">
          <Layers className="w-6 h-6 text-indigo-400" />
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">Visual Workflow Builder</h1>
            <p className="text-slate-400 text-xs mt-0.5">Build multi-step automation sequences powered by Gemini.</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {activeTab === 'editor' && (
            <button 
              onClick={() => setActiveTab('all')} 
              className="px-4 py-2 bg-slate-800 text-slate-300 font-bold text-xs uppercase tracking-wider rounded-xl border border-slate-700 hover:bg-slate-700 transition-all cursor-pointer"
            >
              Back to Workflows
            </button>
          )}
          <button 
            onClick={handleCreateNewWorkflow}
            className="px-4 py-2 bg-indigo-600 text-white font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-indigo-700 transition-all cursor-pointer flex items-center gap-2 shadow-lg shadow-indigo-500/20"
          >
            <Plus className="w-4 h-4" />
            Create Workflow
          </button>
        </div>
      </header>

      {activeTab === 'all' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-grow overflow-auto">
          {workflows.map(wf => (
            <div key={wf.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between hover:border-slate-700 transition-all">
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-lg text-white">{wf.name}</h3>
                  <span className="text-[10px] font-mono text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                    {wf.nodes.length} Blocks
                  </span>
                </div>
                <p className="text-xs text-slate-400 flex items-center gap-2">
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  Trigger: {wf.trigger}
                </p>

                <div className="flex gap-1.5 pt-2">
                  {wf.nodes.map((node, idx) => (
                    <React.Fragment key={node.id}>
                      <span className="text-[10px] font-semibold text-slate-300 bg-slate-800/80 px-2.5 py-1 rounded-lg border border-slate-700/60">
                        {node.service}
                      </span>
                      {idx < wf.nodes.length - 1 && (
                        <ArrowRight className="w-3 h-3 text-slate-600 align-middle self-center" />
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t border-slate-800/80 mt-6">
                <button 
                  onClick={() => handleEditWorkflow(wf.id)}
                  className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-xs font-bold text-slate-200 transition-all cursor-pointer"
                >
                  Edit Canvas
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex-grow grid grid-cols-12 gap-4 overflow-hidden">
          {/* Blocks selector panel */}
          <div className="col-span-3 bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col gap-4 overflow-auto">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Available Elements</h3>
            
            <div className="space-y-2">
              <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">Triggers</p>
              <button 
                onClick={() => handleAddNode('trigger', 'Webhook', 'On Webhook Event')}
                className="w-full text-left bg-slate-800 hover:bg-slate-750 p-3 rounded-xl border border-slate-700/50 flex items-center gap-3 transition-all cursor-pointer"
              >
                <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20 font-bold text-xs">TR</div>
                <div>
                  <p className="text-xs font-bold text-white">Webhook Trigger</p>
                  <p className="text-[9px] text-slate-500">Starts on POST request</p>
                </div>
              </button>
              <button 
                onClick={() => handleAddNode('trigger', 'Scheduler', 'Scheduled Cron')}
                className="w-full text-left bg-slate-800 hover:bg-slate-750 p-3 rounded-xl border border-slate-700/50 flex items-center gap-3 transition-all cursor-pointer"
              >
                <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20 font-bold text-xs">SC</div>
                <div>
                  <p className="text-xs font-bold text-white">Scheduler Cron</p>
                  <p className="text-[9px] text-slate-500">Run weekly / daily</p>
                </div>
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">AI Operations</p>
              <button 
                onClick={() => handleAddNode('ai_decision', 'Gemini AI', 'AI Decision Block')}
                className="w-full text-left bg-slate-800 hover:bg-slate-750 p-3 rounded-xl border border-slate-700/50 flex items-center gap-3 transition-all cursor-pointer"
              >
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/20 font-bold text-xs">AI</div>
                <div>
                  <p className="text-xs font-bold text-white">AI Decision Block</p>
                  <p className="text-[9px] text-slate-500">Gemini smart reasoning</p>
                </div>
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">Actions</p>
              {[
                { name: 'Gmail', desc: 'Send customized email' },
                { name: 'Google Drive', desc: 'Backup and upload' },
                { name: 'Google Calendar', desc: 'Manage events' },
                { name: 'GitHub', desc: 'Push / create issues' },
                { name: 'Firebase', desc: 'Sync collections/auth' },
              ].map(act => (
                <button 
                  key={act.name}
                  onClick={() => handleAddNode('action', act.name, `${act.name} Action`)}
                  className="w-full text-left bg-slate-800 hover:bg-slate-750 p-3 rounded-xl border border-slate-700/50 flex items-center gap-3 transition-all cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-lg bg-slate-700/50 flex items-center justify-center text-slate-300 font-bold text-xs">{act.name.substring(0, 2)}</div>
                  <div>
                    <p className="text-xs font-bold text-white">{act.name}</p>
                    <p className="text-[9px] text-slate-500">{act.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Canvas workspace area */}
          <div className="col-span-6 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col relative overflow-hidden">
            <div className="absolute top-4 right-4 z-20 flex gap-2">
              <button 
                onClick={runSimulation}
                disabled={isSimulating}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-all disabled:opacity-50"
              >
                <PlayCircle className="w-4 h-4" />
                {isSimulating ? 'Simulating...' : 'Deploy & Test Run'}
              </button>
            </div>

            <div className="p-4 border-b border-slate-800/80 bg-slate-900/50 flex justify-between items-center">
              <span className="text-xs font-bold tracking-widest text-slate-400 uppercase">Workflow Canvas</span>
              <span className="text-[10px] font-mono text-slate-500">Interactive Node Drag Space</span>
            </div>

            <div className="flex-grow relative bg-slate-950/20 p-8 flex flex-col gap-4 overflow-y-auto">
              <div className="flex flex-col gap-6 items-center py-10">
                {currentWf?.nodes.map((node, index) => (
                  <div key={node.id} className="flex flex-col items-center w-full">
                    <div 
                      onClick={() => setSelectedNodeId(node.id)}
                      className={`w-72 bg-slate-900 border ${
                        selectedNodeId === node.id ? 'border-indigo-500 shadow-lg shadow-indigo-500/10' : 'border-slate-800'
                      } rounded-2xl p-4 cursor-pointer relative hover:border-slate-700 transition-all`}
                    >
                      {/* Status indicators */}
                      <span className="absolute top-3 right-3 flex h-2 w-2">
                        {node.status === 'running' && (
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                        )}
                        <span className={`relative inline-flex rounded-full h-2 w-2 ${
                          node.status === 'success' ? 'bg-emerald-500' :
                          node.status === 'failed' ? 'bg-red-500' :
                          node.status === 'running' ? 'bg-amber-400' : 'bg-slate-700'
                        }`}></span>
                      </span>

                      <div className="flex gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                          node.type === 'trigger' ? 'bg-indigo-500/10 text-indigo-400' :
                          node.type === 'ai_decision' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-800 text-slate-300'
                        }`}>
                          {node.service.substring(0,2).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white">{node.title}</p>
                          <p className="text-[10px] text-slate-500">{node.service}</p>
                        </div>
                      </div>

                      {Object.keys(node.config).length > 0 && (
                        <div className="mt-3 bg-slate-950/40 border border-slate-800/60 rounded-xl p-2.5">
                          {Object.entries(node.config).map(([k, v]) => (
                            <p key={k} className="text-[9px] font-mono text-slate-400 truncate">
                              <span className="text-slate-600 uppercase">{k}:</span> {v}
                            </p>
                          ))}
                        </div>
                      )}
                    </div>

                    {index < currentWf.nodes.length - 1 && (
                      <div className="h-8 w-0.5 bg-slate-800 flex items-center justify-center">
                        <div className="w-2 h-2 bg-slate-800 rounded-full"></div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Simulated Live Console Logs */}
            <div className="h-44 bg-slate-950 border-t border-slate-800/80 p-4 flex flex-col gap-2 overflow-hidden shrink-0">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Execution Engine Live Logs</span>
                <button onClick={() => setSimulationLogs([])} className="text-[9px] text-slate-500 hover:text-slate-300 uppercase">Clear</button>
              </div>
              <div className="flex-1 bg-slate-900 border border-slate-800/80 rounded-xl p-3 font-mono text-[10px] text-slate-300 overflow-y-auto space-y-1">
                {simulationLogs.length === 0 ? (
                  <span className="text-slate-600">Console idle. Hit "Deploy & Test Run" to view real-time log stream.</span>
                ) : (
                  simulationLogs.map((log, i) => (
                    <div key={i} className="leading-relaxed">{log}</div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Node Config / Error Limits Panel */}
          <div className="col-span-3 bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col gap-4 overflow-auto">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Configure Engine</h3>

            {/* Error Handlers and Retry Limits */}
            <div className="bg-slate-950/40 border border-slate-800/60 p-4 rounded-xl space-y-4">
              <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">Error & Retry Rules</p>
              
              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-400 uppercase">Retry Limit (Attempts)</label>
                <select 
                  value={retryLimit} 
                  onChange={(e) => setRetryLimit(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs focus:outline-none focus:border-indigo-500"
                >
                  <option value={1}>1 Attempt</option>
                  <option value={2}>2 Attempts</option>
                  <option value={3}>3 Attempts (Default)</option>
                  <option value={5}>5 Attempts</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-400 uppercase">Base Backoff Delay</label>
                <select 
                  value={retryInterval} 
                  onChange={(e) => setRetryInterval(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs focus:outline-none focus:border-indigo-500"
                >
                  <option value={1}>1 Second</option>
                  <option value={2}>2 Seconds (Recommended)</option>
                  <option value={5}>5 Seconds</option>
                </select>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase">Notify Admin on Fail</span>
                <input 
                  type="checkbox" 
                  checked={notifyOnFailure} 
                  onChange={(e) => setNotifyOnFailure(e.target.checked)}
                  className="rounded bg-slate-900 border-slate-850 text-indigo-600 focus:ring-0"
                />
              </div>
            </div>

            {selectedNode ? (
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                  <span className="text-xs font-bold text-white uppercase truncate max-w-[150px]">{selectedNode.title}</span>
                  <button onClick={() => handleDeleteNode(selectedNode.id)} className="p-1 text-red-500 hover:text-red-400">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-3">
                  <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">Configure Properties</p>
                  
                  {selectedNode.type === 'trigger' && (
                    <div className="space-y-2">
                      <label className="text-[10px] text-slate-400 uppercase block">Trigger Interval / Event</label>
                      <input 
                        type="text" 
                        value={selectedNode.config.schedule || ''} 
                        onChange={(e) => handleNodeConfigChange('schedule', e.target.value)}
                        placeholder="E.g., Every hour" 
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-xs focus:outline-none"
                      />
                    </div>
                  )}

                  {selectedNode.type === 'ai_decision' && (
                    <div className="space-y-3">
                      <div className="space-y-1.5">
                        <label className="text-[10px] text-slate-400 uppercase block">AI Reasoning Task</label>
                        <textarea 
                          value={selectedNode.config.task || ''} 
                          onChange={(e) => handleNodeConfigChange('task', e.target.value)}
                          placeholder="E.g., Analyze output data and categorize" 
                          rows={3}
                          className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-xs focus:outline-none resize-none"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] text-slate-400 uppercase block">Model Selection</label>
                        <select 
                          value={selectedNode.config.model || 'gemini-3.5-flash'} 
                          onChange={(e) => handleNodeConfigChange('model', e.target.value)}
                          className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-xs focus:outline-none"
                        >
                          <option value="gemini-3.5-flash">gemini-3.5-flash (Fast)</option>
                          <option value="gemini-3.1-pro-preview">gemini-3.1-pro-preview (Smart)</option>
                        </select>
                      </div>
                    </div>
                  )}

                  {selectedNode.type === 'action' && (
                    <div className="space-y-2">
                      <label className="text-[10px] text-slate-400 uppercase block">Destination / Parameter</label>
                      <input 
                        type="text" 
                        value={selectedNode.config.to || selectedNode.config.folder || selectedNode.config.path || ''} 
                        onChange={(e) => {
                          const key = selectedNode.service === 'Gmail' ? 'to' : 'path';
                          handleNodeConfigChange(key, e.target.value);
                        }}
                        placeholder="E.g., admin@company.com" 
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-xs focus:outline-none"
                      />
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-slate-600 text-xs">
                Click any node on the canvas to edit its properties, custom parameters, and AI logic inputs.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
