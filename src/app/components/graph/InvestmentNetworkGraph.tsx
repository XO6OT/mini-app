// components/graph/InvestmentNetworkGraph.tsx
'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { Node, Edge, GraphData } from '@/types/graph';

interface D3Node extends d3.SimulationNodeDatum {
  id: string;
  name: string;
  type: 'company' | 'person' | 'fund' | 'investment_round';
  description?: string;
  status?: 'active' | 'exited';
  industry?: string;
  position?: string;
  amount?: number;
  date?: string;
}

interface D3Edge {
  source: string | D3Node;
  target: string | D3Node;
  type: string;
  amount?: number;
  date?: string;
}

interface InvestmentNetworkGraphProps {
  companyId: string;
  filters: {
    connectionTypes: string[];
    years: string[];
    investmentRanges: string[];
  };
}

export default function InvestmentNetworkGraph({ 
  companyId,
  filters 
}: InvestmentNetworkGraphProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [graphData, setGraphData] = useState<GraphData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const simulationRef = useRef<d3.Simulation<D3Node, undefined> | null>(null);

  // Загрузка данных
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Используем моковые данные для демонстрации
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Полные моковые данные всех компаний и связей
        const allNodes: Node[] = [
          { 
            id: '1', 
            name: 'ООО "Ромашка"', 
            type: 'company',
            description: 'Производство продуктов питания',
            industry: 'Food',
            status: 'active'
          },
          { 
            id: '2', 
            name: 'АО "Лютик"', 
            type: 'company',
            description: 'IT разработка',
            industry: 'Technology',
            status: 'active'
          },
          { 
            id: '3', 
            name: 'ЗАО "Василек"', 
            type: 'company',
            description: 'Логистические услуги',
            industry: 'Logistics',
            status: 'active'
          },
          { 
            id: '4', 
            name: 'ПАО "Тюльпан"', 
            type: 'company',
            description: 'Сельское хозяйство',
            industry: 'Agriculture',
            status: 'active'
          },
          { 
            id: '5', 
            name: 'ООО "Орхидея"', 
            type: 'company',
            description: 'Розничная торговля',
            industry: 'Retail',
            status: 'active'
          }
        ];
        
        const allEdges: Edge[] = [
          { source: '1', target: '2', type: 'партнерство', amount: 500000, date: '2023-05-15' },
          { source: '1', target: '3', type: 'поставки', amount: 300000, date: '2023-06-20' },
          { source: '2', target: '3', type: 'совместные проекты', amount: 200000, date: '2023-07-10' },
          { source: '2', target: '4', type: 'инвестиции', amount: 800000, date: '2023-09-01' },
          { source: '4', target: '5', type: 'инвестиции', amount: 1000000, date: '2023-08-01' }
        ];
        
        // Находим выбранную компанию
        const selectedCompany = allNodes.find(node => node.id === companyId);
        if (!selectedCompany) {
          setError('Company not found');
          return;
        }
        
        // Находим все связи, связанные с выбранной компанией
        const relatedEdges = allEdges.filter(edge => 
          edge.source === companyId || edge.target === companyId
        );
        
        // Находим все компании, связанные с выбранной компанией
        const relatedCompanyIds = new Set<string>();
        relatedEdges.forEach(edge => {
          if (edge.source === companyId) relatedCompanyIds.add(edge.target as string);
          if (edge.target === companyId) relatedCompanyIds.add(edge.source as string);
        });
        
        // Создаем финальный набор узлов
        const nodes = [selectedCompany];
        relatedCompanyIds.forEach(id => {
          const company = allNodes.find(node => node.id === id);
          if (company) nodes.push(company);
        });
        
        // Создаем финальный набор связей
        const edges = relatedEdges;
        
        setGraphData({ nodes, edges });
        
        // Добавляем отладочную информацию
        console.log('Selected company:', selectedCompany.name);
        console.log('Related companies:', Array.from(relatedCompanyIds).map(id => {
          const company = allNodes.find(node => node.id === id);
          return company ? company.name : id;
        }));
        console.log('Related edges count:', relatedEdges.length);
        console.log('Related edges:', relatedEdges);
        
      } catch (err) {
        setError('Failed to load investment network');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchData();
  }, [companyId]);

  // Отрисовка графа
  useEffect(() => {
    if (!graphData || !svgRef.current || !containerRef.current) return;

    const svg = d3.select(svgRef.current);
    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;
    
    // Очищаем предыдущий график
    svg.selectAll('*').remove();
    
    // Создаем D3-совместимые данные
    const d3Nodes: D3Node[] = graphData.nodes.map(node => ({
      ...node,
      x: width / 2 + (Math.random() - 0.5) * 200,
      y: height / 2 + (Math.random() - 0.5) * 200,
    }));
    
    // Создаем связи с правильными ссылками
    const d3Edges: D3Edge[] = graphData.edges.map(edge => {
      const sourceNode = d3Nodes.find(n => n.id === edge.source);
      const targetNode = d3Nodes.find(n => n.id === edge.target);
      
      return {
        ...edge,
        source: sourceNode || edge.source,
        target: targetNode || edge.target
      };
    }).filter(edge => 
      typeof edge.source !== 'string' && typeof edge.target !== 'string'
    );
    
    // Создаем силовую симуляцию с более сбалансированными параметрами
    const simulation = d3.forceSimulation<D3Node>(d3Nodes)
      .force('link', d3.forceLink(d3Edges)
        .id(d => (d as D3Node).id)
        .distance(200)
      )
      .force('charge', d3.forceManyBody()
        .strength(-150)
      )
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(100))
      .alphaDecay(0.05);
    
    simulationRef.current = simulation;
    
    // Создаем связи
    const link = svg.append('g')
      .attr('class', 'links')
      .selectAll('line')
      .data(d3Edges)
      .join('line')
      .attr('stroke', '#4B5563')
      .attr('stroke-width', 2)
      .attr('stroke-opacity', 0.6);
    
    // Создаем узлы
    const node = svg.append('g')
      .attr('class', 'nodes')
      .selectAll('g')
      .data(d3Nodes)
      .join('g')
      .attr('class', 'node')
      .call(d3.drag<SVGGElement, D3Node>()
        .on('start', dragstarted)
        .on('drag', dragged)
        .on('end', dragended) as any);
    
    // Рисуем узлы
    node.each(function(d) {
      const nodeGroup = d3.select(this);
      
      // Определяем цвет в зависимости от типа узла
      let fillColor = '#3B82F6'; // Синий по умолчанию для компаний
      if (d.id === companyId) fillColor = '#EF4444'; // Красный для выбранной компании
      
      // Рисуем прямоугольники для всех узлов
      nodeGroup.append('rect')
        .attr('width', 140)
        .attr('height', 60)
        .attr('rx', 8)
        .attr('ry', 8)
        .attr('fill', fillColor)
        .attr('stroke', '#1E40AF')
        .attr('stroke-width', 2);
      
      // Добавляем текст
      nodeGroup.append('text')
        .attr('x', 70)
        .attr('y', 30)
        .attr('text-anchor', 'middle')
        .attr('fill', 'white')
        .attr('font-size', '12px')
        .attr('font-weight', 'bold')
        .attr('dy', '0.35em')
        .text(d.name);
    });
    
    // Функции для drag and drop
    function dragstarted(event: d3.D3DragEvent<SVGGElement, D3Node, any>) {
      if (!event.active && simulation) simulation.alphaTarget(0.3).restart();
      event.subject.fx = event.subject.x;
      event.subject.fy = event.subject.y;
    }
    
    function dragged(event: d3.D3DragEvent<SVGGElement, D3Node, any>) {
      event.subject.fx = event.x;
      event.subject.fy = event.y;
    }
    
    function dragended(event: d3.D3DragEvent<SVGGElement, D3Node, any>) {
      if (!event.active && simulation) simulation.alphaTarget(0);
      event.subject.fx = null;
      event.subject.fy = null;
    }
    
    // Обновляем позиции при каждом шаге симуляции
    simulation.on('tick', () => {
      link
        .attr('x1', d => typeof d.source !== 'string' ? d.source.x! : width / 2)
        .attr('y1', d => typeof d.source !== 'string' ? d.source.y! : height / 2)
        .attr('x2', d => typeof d.target !== 'string' ? d.target.x! : width / 2)
        .attr('y2', d => typeof d.target !== 'string' ? d.target.y! : height / 2);
      
      node.attr('transform', d => `translate(${d.x! - 70}, ${d.y! - 30})`);
    });
    
    // Добавляем масштабирование
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 2])
      .on('zoom', (event) => {
        svg.selectAll('.nodes, .links').attr('transform', event.transform);
      });
    
    svg.call(zoom);
    
    // Обработка изменения размера окна
    const resizeObserver = new ResizeObserver(() => {
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight;
      
      svg.attr('width', newWidth)
         .attr('height', newHeight);
         
      simulation.force('center', d3.forceCenter(newWidth / 2, newHeight / 2));
      simulation.alpha(0.5).restart();
    });
    
    resizeObserver.observe(container);
    
    return () => {
      resizeObserver.disconnect();
      simulation.stop();
    };
  }, [graphData, companyId]);

  if (isLoading) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error || !graphData) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400 mb-2">{error || 'No investment data available'}</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="w-full h-full">
        <svg ref={svgRef} className="w-full h-full" />
      </div>
      <div className="absolute bottom-4 left-4 bg-gray-400 p-2 rounded-md shadow-md text-sm">
        
        <p>Используйте колесико мыши для масштабирования</p>
        <p>Перетаскивайте узлы для изменения расположения</p>
      </div>
    </div>
  );
}