'use client';

import React, { useState, useMemo } from 'react';
import { mockCompanies, mockGraphData } from '@/lib/mockData';
import InvestmentNetworkGraph from './components/graph/InvestmentNetworkGraph';

const SearchBar = ({ searchTerm, setSearchTerm }: { searchTerm: string, setSearchTerm: (term: string) => void }) => {
  return (
    <div className="mb-6">
      <input
        type="text"
        placeholder="Поиск по названию или ИНН..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-400"
      />
    </div>
  );
};

const CompaniesTable = ({ 
  companies, 
  onSelectCompany 
}: { 
  companies: any[], 
  onSelectCompany: (company: any) => void 
}) => {
  return (
    <div className="overflow-x-auto shadow-md rounded-lg">
      <table className="min-w-full bg-white border border-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ИНН</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Название</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Адрес</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Действия</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {companies.map(company => (
            <tr key={company.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{company.id}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{company.inn}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{company.name}</td>
              <td className="px-6 py-4 text-sm text-gray-900">{company.address}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <button
                  onClick={() => onSelectCompany(company)}
                  className="text-blue-600 hover:text-blue-900 transition-colors"
                >
                  Подробнее
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const CompanyModal = ({ 
  company, 
  onClose 
}: { 
  company: any, 
  onClose: () => void 
}) => {
  const [activeTab, setActiveTab] = useState('info');
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-800">{company.name}</h2>
          <button 
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            &times;
          </button>
        </div>
        
        <div className="flex border-b">
          <button
            className={`flex-1 py-3 font-medium ${activeTab === 'info' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-600'}`}
            onClick={() => setActiveTab('info')}
          >
            Информация
          </button>
          <button
            className={`flex-1 py-3 font-medium ${activeTab === 'connections' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-600'}`}
            onClick={() => setActiveTab('connections')}
          >
            Связи
          </button>
        </div>
        
        <div className="p-6 overflow-auto" style={{ maxHeight: 'calc(90vh - 150px)' }}>
        {activeTab === 'info' && (
  <div className="space-y-4">
    <div>
      <h3 className="text-sm font-medium text-gray-500">ИНН</h3>
      <p className="text-lg text-gray-500">{company.inn}</p>
    </div>
    <div>
      <h3 className="text-sm font-medium text-gray-500">Адрес</h3>
      <p className="text-lg text-gray-500">{company.address}</p>
    </div>
    <div>
      <h3 className="text-sm font-medium text-gray-500">Описание</h3>
      <p className="text-lg text-gray-500">{company.description}</p>
    </div>
  </div>
)}
          
          {activeTab === 'connections' && (
            <div>
              <h3 className="text-lg font-medium text-gray-500 mb-4">Связи компании</h3>
              <div className="h-96 border rounded-lg">
                <InvestmentNetworkGraph 
                  companyId={company.id} 
                  filters={{
                    connectionTypes: ['партнерство', 'поставки', 'инвестиции', 'сотрудничество', 'совместные проекты'],
                    years: ['2021', '2022', '2023'],
                    investmentRanges: ['500000-1000000', '1000000-2000000']
                  }} 
                />
              </div>
              <div className="mt-4 text-sm text-gray-600">
               
                
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default function Home() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCompany, setSelectedCompany] = useState<any>(null);
  
  // Фильтрация компаний по поисковому запросу
  const filteredCompanies = useMemo(() => {
    if (!searchTerm) return mockCompanies;
    const lowerSearchTerm = searchTerm.toLowerCase();
    return mockCompanies.filter(company => 
      company.name.toLowerCase().includes(lowerSearchTerm) || 
      company.inn.includes(searchTerm)
    );
  }, [searchTerm]);
  
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        <header className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Поиск компаний</h1>
          <p className="text-gray-600">Найдите информацию о компаниях и их связях</p>
        </header>
        
        <main className="bg-white rounded-xl shadow-md p-6">
          <SearchBar searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
          
          {filteredCompanies.length > 0 ? (
            <CompaniesTable 
              companies={filteredCompanies} 
              onSelectCompany={setSelectedCompany} 
            />
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">Компании не найдены. Попробуйте изменить поисковый запрос.</p>
            </div>
          )}
          
          {selectedCompany && (
            <CompanyModal 
              company={selectedCompany}
              onClose={() => setSelectedCompany(null)}
            />
          )}
        </main>
        
        <footer className="mt-8 text-center text-gray-500 text-sm">
          <p>© 2023 Поиск компаний. Все права защищены.</p>
        </footer>
      </div>
    </div>
  );
}