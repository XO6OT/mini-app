// // src/app/components/graph/InvestmentNetworkGraph.tsx
// 'use client';

// import React, { useEffect, useRef, useState } from 'react';
// import * as d3 from 'd3';
// import { Node, Edge, GraphData } from '@/types/graph';

// interface D3Node extends d3.SimulationNodeDatum {
//   id: string;
//   name: string;
//   type: 'company' | 'person' | 'fund' | 'investment_round';
//   description?: string;
//   status?: 'active' | 'exited';
//   industry?: string;
//   position?: string;
//   amount?: number;
//   date?: string;
// }

// interface D3Edge {
//   source: D3Node;
//   target: D3Node;
//   type: string;
//   amount?: number;
//   date?: string;
// }

// interface InvestmentNetworkGraphProps {
//   companyId: string;
//   filters: {
//     connectionTypes: string[];
//     years: string[];
//     investmentRanges: string[];
//   };
// }

// export default function InvestmentNetworkGraph({ 
//   companyId,
//   filters 
// }: InvestmentNetworkGraphProps) {
//   const svgRef = useRef<SVGSVGElement>(null);
//   const containerRef = useRef<HTMLDivElement>(null);
//   const [graphData, setGraphData] = useState<GraphData | null>(null);
//   const [isLoading, setIsLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);
//   const [tooltip, setTooltip] = useState<{
//     visible: boolean;
//     x: number;
//     y: number;
//     content: React.ReactNode;
//   }>({
//     visible: false,
//     x: 0,
//     y: 0,
//     content: null
//   });
//   const [highlightedNodes, setHighlightedNodes] = useState<Set<string>>(new Set());
//   const simulationRef = useRef<d3.Simulation<D3Node, D3Edge> | null>(null);

//   // Загрузка данных
//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         // Используем моковые данные для демонстрации
//         await new Promise(resolve => setTimeout(resolve, 500));
        
//         // Формируем графовые данные
//         const nodes: Node[] = [
//           { 
//             id: companyId, 
//             name: 'ООО "Ромашка"', 
//             type: 'company',
//             description: 'Производство продуктов питания',
//             industry: 'Food Production',
//             status: 'active'
//           } as Node
//         ];
        
//         const edges: Edge[] = [];
        
//         // Добавляем отношения как узлы и ребра
//         const relatedCompanies = [
//           { id: '2', name: 'АО "Лютик"', type: 'company' as const, description: 'IT разработка' },
//           { id: '3', name: 'ЗАО "Василек"', type: 'company' as const, description: 'Логистические услуги' }
//         ];
        
//         relatedCompanies.forEach(rel => {
//           nodes.push({
//               id: rel.id,
//               name: rel.name,
//               type: rel.type,
//               description: rel.description,
//               industry: '',
//               status: 'active' as const
//           } as Node);
          
//           edges.push({
//             source: companyId,
//             target: rel.id,
//             type: 'партнерство',
//             amount: 1000000,
//             date: '2022-01-15'
//           });
//         });
        
//         setGraphData({ nodes, edges });
//       } catch (err) {
//         setError('Failed to load investment network');
//       } finally {
//         setIsLoading(false);
//       }
//     };
    
//     fetchData();
//   }, [companyId]);

//   // Отрисовка графа
//   useEffect(() => {
//     if (!graphData || !svgRef.current || !containerRef.current) return;

//     const svg = d3.select(svgRef.current);
//     const container = containerRef.current;
//     const width = Math.max(container.clientWidth, 600);
//     const height = Math.max(container.clientHeight, 400);
    
//     // Устанавливаем размеры SVG
//     svg.attr('width', width)
//        .attr('height', height);
    
//     // Очищаем предыдущий график
//     svg.selectAll('*').remove();
    
//     // Создаем D3-совместимые данные
//     const d3Nodes = graphData.nodes.map((node: any) => ({
//       ...node,
//       x: width / 2,
//       y: height / 2,
//       fx: null,
//       fy: null
//     })) as D3Node[];
    
//     const d3Edges = graphData.edges.map((edge: Edge) => {
//       const sourceNode = d3Nodes.find(n => n.id === edge.source);
//       const targetNode = d3Nodes.find(n => n.id === edge.target);
      
//       if (!sourceNode || !targetNode) {
//         return null;
//       }
      
//       return {
//         ...edge,
//         source: sourceNode,
//         target: targetNode
//       };
//     }).filter((edge): edge is D3Edge => edge !== null);
    
//     // Создаем силовую симуляцию
//     const simulation = d3.forceSimulation<D3Node>(d3Nodes)
//       .force('link', d3.forceLink(d3Edges).id((d: any) => d.id).distance(150))
//       .force('charge', d3.forceManyBody().strength(-80))  // Сила отталкивания
//       .force('center', d3.forceCenter(width / 2, height / 2))  // Центрирование
//       .force('collision', d3.forceCollide().radius(70));  // Коллизии
    
//     simulationRef.current = simulation;
    
//     // Создаем связи
//     const link = svg.append('g')
//       .attr('class', 'links')
//       .selectAll('line')
//       .data(d3Edges)
//       .join('line')
//       .attr('stroke', '#3b82f6')  // Голубой цвет
//       .attr('stroke-width', 2)    // Толщина
//       .attr('stroke-opacity', 0.8);
    
//     // Функции для drag and drop
//     function dragstarted(event: d3.D3DragEvent<SVGGElement, D3Node, any>) {
//       if (!event.active) simulation.alphaTarget(0.3).restart();
//       if (event.subject) {
//         event.subject.fx = event.subject.x;
//         event.subject.fy = event.subject.y;
//       }
//     }
    
//     function dragged(event: d3.D3DragEvent<SVGGElement, D3Node, any>) {
//       if (event.subject) {
//         event.subject.fx = event.x;
//         event.subject.fy = event.y;
//       }
//     }
    
//     function dragended(event: d3.D3DragEvent<SVGGElement, D3Node, any>) {
//       if (!event.active) simulation.alphaTarget(0);
//       if (event.subject) {
//         event.subject.fx = null;
//         event.subject.fy = null;
//       }
//     }
    
//     // Функции для рисования узлов разных типов
//     const drawNode = (nodeGroup: d3.Selection<SVGGElement, D3Node, any, any>, node: D3Node) => {
//       switch (node.type) {
//         case 'company':
//           return drawCompanyNode(nodeGroup, node);
//         case 'person':
//           return drawPersonNode(nodeGroup, node);
//         case 'fund':
//           return drawFundNode(nodeGroup, node);
//         case 'investment_round':
//           return drawInvestmentRoundNode(nodeGroup, node);
//         default:
//           return drawDefaultNode(nodeGroup, node);
//       }
//     };
    
//     const drawCompanyNode = (nodeGroup: d3.Selection<SVGGElement, D3Node, any, any>, node: D3Node) => {
//       const g = nodeGroup.append('g');
      
//       // Прямоугольник
//       g.append('rect')
//         .attr('width', 80)
//         .attr('height', 60)
//         .attr('rx', 5)
//         .attr('ry', 5)
//         .attr('fill', '#3b82f6')
//         .attr('stroke', '#1d4ed8')
//         .attr('stroke-width', 1);
      
//       // Текст
//       g.append('text')
//         .attr('x', 40)
//         .attr('y', 35)
//         .attr('text-anchor', 'middle')
//         .attr('fill', 'white')
//         .attr('font-size', '14px')
//         .text(node.name ? node.name[0] : '?');
      
//       return g;
//     };
    
//     const drawPersonNode = (nodeGroup: d3.Selection<SVGGElement, D3Node, any, any>, node: D3Node) => {
//       const g = nodeGroup.append('g');
      
//       // Круг
//       g.append('circle')
//         .attr('r', 30)
//         .attr('fill', '#10b981')
//         .attr('stroke', '#047857')
//         .attr('stroke-width', 1);
      
//       // Текст
//       g.append('text')
//         .attr('x', 0)
//         .attr('y', 5)
//         .attr('text-anchor', 'middle')
//         .attr('fill', 'white')
//         .attr('font-size', '16px')
//         .text(node.name ? node.name[0] : '?');
      
//       return g;
//     };
    
//     const drawFundNode = (nodeGroup: d3.Selection<SVGGElement, D3Node, any, any>, node: D3Node) => {
//       const g = nodeGroup.append('g');
      
//       // Шестиугольник
//       const points: string[] = [];
//       for (let i = 0; i < 6; i++) {
//         const angle = (Math.PI / 3) * i;
//         const x = 30 * Math.cos(angle);
//         const y = 30 * Math.sin(angle);
//         points.push(`${x},${y}`);
//       }
      
//       g.append('polygon')
//         .attr('points', points.join(' '))
//         .attr('fill', '#8b5cf6')
//         .attr('stroke', '#7c3aed')
//         .attr('stroke-width', 1);
      
//       // Текст
//       g.append('text')
//         .attr('x', 0)
//         .attr('y', 5)
//         .attr('text-anchor', 'middle')
//         .attr('fill', 'white')
//         .attr('font-size', '14px')
//         .text(node.name ? node.name[0] : '?');
      
//       return g;
//     };
    
//     const drawInvestmentRoundNode = (nodeGroup: d3.Selection<SVGGElement, D3Node, any, any>, node: D3Node) => {
//       const g = nodeGroup.append('g');
      
//       // Ромб
//       g.append('path')
//         .attr('d', 'M0,-25 L25,0 0,25 -25,0 Z')
//         .attr('fill', '#f97316')
//         .attr('stroke', '#ea580c')
//         .attr('stroke-width', 1);
      
//       // Текст
//       g.append('text')
//         .attr('x', 0)
//         .attr('y', 5)
//         .attr('text-anchor', 'middle')
//         .attr('fill', 'white')
//         .attr('font-size', '12px')
//         .text(node.amount ? `$${(node.amount / 1000000).toFixed(1)}M` : '');
      
//       return g;
//     };
    
//     const drawDefaultNode = (nodeGroup: d3.Selection<SVGGElement, D3Node, any, any>, node: D3Node) => {
//       const g = nodeGroup.append('g');
      
//       // Круг по умолчанию
//       g.append('circle')
//         .attr('r', 25)
//         .attr('fill', '#94a3b8')
//         .attr('stroke', '#475569')
//         .attr('stroke-width', 1);
      
//       // Текст
//       g.append('text')
//         .attr('x', 0)
//         .attr('y', 5)
//         .attr('text-anchor', 'middle')
//         .attr('fill', 'white')
//         .attr('font-size', '14px')
//         .text(node.name ? node.name[0] : '?');
      
//       return g;
//     };
    
//     // Создаем узлы
//     const nodeSelection = svg.append('g')
//       .attr('class', 'nodes')
//       .selectAll('g')
//       .data(d3Nodes)
//       .join('g')
//       .attr('class', 'node')
//       .call((d3.drag<SVGGElement, D3Node>()
//         .on('start', dragstarted)
//         .on('drag', dragged)
//         .on('end', dragended)
//       ) as any);

//     // Рисуем узлы
//     nodeSelection.each(((d: D3Node, i: number, nodes: any) => {
//       const g = drawNode(d3.select(nodes[i]), d);
//       g.attr('transform', () => `translate(${d.x ?? width / 2}, ${d.y ?? height / 2})`);
//     }) as any);
    
//     // Обновляем позиции при каждом шаге симуляции
//     simulation.on('tick', () => {
//       link
//         .attr('x1', d => d.source.x!)
//         .attr('y1', d => d.source.y!)
//         .attr('x2', d => d.target.x!)
//         .attr('y2', d => d.target.y!);
      
//       nodeSelection.attr('transform', (d: D3Node) => 
//         `translate(${d.x ?? width / 2}, ${d.y ?? height / 2})`
//       );
//     });
    
//     // Обработчики событий для узлов
//     nodeSelection.on('mouseover', (event: MouseEvent, d: D3Node) => {
//       // Подсвечиваем связанные элементы
//       const relatedNodes = new Set<string>();
//       relatedNodes.add(d.id);
      
//       graphData.edges.forEach((edge: Edge) => {
//         if (edge.source === d.id || edge.target === d.id) {
//           relatedNodes.add(edge.source);
//           relatedNodes.add(edge.target);
//         }
//       });
      
//       setHighlightedNodes(relatedNodes);
      
//       // Показываем тултип
//       setTooltip({
//         visible: true,
//         x: event.clientX,
//         y: event.clientY,
//         content: (
//           <div className="bg-gray-800 p-3 rounded-lg shadow-lg border border-gray-700 max-w-xs">
//             <div className="flex items-center mb-2">
//               <h4 className="font-bold text-white">{d.name}</h4>
//             </div>
//             <p className="text-gray-300 text-sm mb-1">{d.description}</p>
//             {d.industry && (
//               <p className="text-gray-400 text-xs">Industry: {d.industry}</p>
//             )}
//             {d.position && (
//               <p className="text-gray-400 text-xs">Position: {d.position}</p>
//             )}
//             {d.amount && (
//               <p className="text-gray-400 text-xs">Amount: ${d.amount?.toLocaleString()}</p>
//             )}
//             {d.date && (
//               <p className="text-gray-400 text-xs">Date: {new Date(d.date).getFullYear()}</p>
//             )}
//             <div className="mt-2 flex items-center">
//               <span className={`w-2 h-2 rounded-full mr-2 ${d.status === 'active' ? 'bg-green-500' : 'bg-red-500'}`} />
//               <span className="text-xs text-gray-400">{d.status === 'active' ? 'Active' : 'Exited'}</span>
//             </div>
//           </div>
//         )
//       });
//     });
    
//     nodeSelection.on('mouseout', () => {
//       // Сбрасываем подсветку
//       setHighlightedNodes(new Set());
      
//       // Скрываем тултип
//       setTooltip(prev => ({ ...prev, visible: false }));
//     });
    
//     // Обработка клика на узел
//     nodeSelection.on('click', (event: MouseEvent, d: D3Node) => {
//       event.stopPropagation();
//       console.log('Node clicked:', d);
//     });
    
//     // Обработка клика на SVG (чтобы закрывать тултип при клике вне узла)
//     svg.on('click', () => {
//       setTooltip(prev => ({ ...prev, visible: false }));
//     });
    
//     // Обработка изменения размера окна
//     const resizeObserver = new ResizeObserver(() => {
//       const newWidth = Math.max(container.clientWidth, 600);
//       const newHeight = Math.max(container.clientHeight, 400);
      
//       svg.attr('width', newWidth)
//          .attr('height', newHeight);
         
//       simulation.force('center', d3.forceCenter(newWidth / 2, newHeight / 2));
//       simulation.alpha(1).restart();
//     });
    
//     resizeObserver.observe(container);
    
//     return () => {
//       resizeObserver.disconnect();
//       simulation.stop();
//     };
//   }, [graphData, filters]);
  
//   // Функция для экспорта в PNG
//   const exportToPNG = () => {
//     if (!svgRef.current) return;
    
//     const svg = svgRef.current;
//     const serializer = new XMLSerializer();
//     const source = serializer.serializeToString(svg);
    
//     const image = new Image();
//     image.src = 'image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(source)));
    
//     image.onload = function() {
//       const canvas = document.createElement('canvas');
//       canvas.width = svg.clientWidth;
//       canvas.height = svg.clientHeight;
      
//       const context = canvas.getContext('2d');
//       if (context) {
//         context.drawImage(image, 0, 0);
        
//         const link = document.createElement('a');
//         link.download = `${companyId}-investment-network.png`;
//         link.href = canvas.toDataURL('image/png');
//         link.click();
//       }
//     };
//   };
  
//   // Функция для экспорта в CSV
//   const exportToCSV = () => {
//     if (!graphData) return;
    
//     // Формируем CSV
//     let csvContent = 'Source,Target,Relationship Type,Amount,Date\n';
    
//     graphData.edges.forEach(edge => {
//       const sourceNode = graphData.nodes.find(n => n.id === edge.source);
//       const targetNode = graphData.nodes.find(n => n.id === edge.target);
      
//       const amount = edge.amount ? `$${edge.amount.toLocaleString()}` : '';
//       const date = edge.date ? new Date(edge.date).toLocaleDateString() : '';
      
//       csvContent += `${sourceNode?.name || ''},${targetNode?.name || ''},${edge.type},${amount},${date}\n`;
//     });
    
//     // Создаем и скачиваем файл
//     const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
//     const url = URL.createObjectURL(blob);
    
//     const link = document.createElement('a');
//     link.setAttribute('href', url);
//     link.setAttribute('download', `${companyId}-investment-network.csv`);
//     document.body.appendChild(link);
//     link.click();
//     document.body.removeChild(link);
//     URL.revokeObjectURL(url);
//   };

//   if (isLoading) {
//     return (
//       <div className="w-full h-full flex items-center justify-center">
//         <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
//       </div>
//     );
//   }

//   if (error || !graphData) {
//     return (
//       <div className="w-full h-full flex items-center justify-center">
//         <div className="text-center">
//           <p className="text-gray-400 mb-2">{error || 'No investment data available'}</p>
//           <button 
//             onClick={() => window.location.reload()}
//             className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
//           >
//             Retry
//           </button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="relative w-full h-full">
//       <div ref={containerRef} className="w-full h-full">
//         <svg 
//           ref={svgRef} 
//           className="w-full h-full"
//           style={{ 
//             filter: highlightedNodes.size > 0 
//               ? 'url(#highlight-filter)' 
//               : 'none' 
//           }}
//         >
//           {/* Фильтр для подсветки */}
//           <defs>
//             <filter id="highlight-filter" x="-50%" y="-50%" width="200%" height="200%">
//               <feGaussianBlur in="SourceAlpha" stdDeviation="3" result="blur" />
//               <feColorMatrix in="blur" type="matrix" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 0.5 0" result="blur" />
//               <feMerge>
//                 <feMergeNode in="blur" />
//                 <feMergeNode in="SourceGraphic" />
//               </feMerge>
//             </filter>
//           </defs>
//         </svg>
//       </div>
      
//       {tooltip.visible && (
//         <div 
//           className="fixed z-50 pointer-events-none"
//           style={{ 
//             left: `${tooltip.x}px`, 
//             top: `${tooltip.y}px`,
//             transform: 'translate(10px, 10px)'
//           }}
//         >
//           {tooltip.content}
//         </div>
//       )}
      
//       <div className="absolute bottom-4 right-4 flex space-x-2">
//         <button
//           onClick={exportToPNG}
//           className="px-3 py-1 bg-gray-700 text-white rounded hover:bg-gray-600 transition-colors"
//           title="Export as PNG"
//         >
//           <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
//             <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 00 2 2h12a2 2 0 00 2-2V5a2 2 0 00-2-2H4zm12 12H4V5h12v10zm-8-5a1 1 0 012 0v3a1 1 0 01-2 0v-3z" clipRule="evenodd" />
//           </svg>
//         </button>
//         <button
//           onClick={exportToCSV}
//           className="px-3 py-1 bg-gray-700 text-white rounded hover:bg-gray-600 transition-colors"
//           title="Export as CSV"
//         >
//           <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
//             <path fillRule="evenodd" d="M6 2a2 2 0 00-2 2v12a2 2 0 00 2 2h8a2 2 0 00 2-2V4a2 2 0 00-2-2H6zm1 2a1 1 0 000 2v7a1 1 0 000 2 0v-7a1 1 0 10-2 0v7a1 1 0 102 0v-7a3 3 0 00-6 0v7a3 3 0 00 6 0v-1a1 1 0 102 0v1a5 5 0 01-10 0v-7a5 5 0 0110 0z" clipRule="evenodd" />
//           </svg>
//         </button>
//       </div>
//     </div>
//   );
// }