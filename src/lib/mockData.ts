export const mockCompanies = [
    { 
      id: '1', 
      inn: '770101001', 
      name: 'ООО "Ромашка"', 
      address: 'Москва, ул. Ленина, 1', 
      description: 'Производство продуктов питания',
      type: 'company',
      status: 'active'
    },
    { 
      id: '2', 
      inn: '770202002', 
      name: 'АО "Лютик"', 
      address: 'Санкт-Петербург, Невский пр., 10', 
      description: 'IT разработка',
      type: 'company',
      status: 'active'
    },
    { 
      id: '3', 
      inn: '770303003', 
      name: 'ЗАО "Василек"', 
      address: 'Екатеринбург, ул. Мира, 5', 
      description: 'Логистические услуги',
      type: 'company',
      status: 'active'
    },
    { 
      id: '4', 
      inn: '770404004', 
      name: 'ПАО "Тюльпан"', 
      address: 'Новосибирск, ул. Сибирская, 25', 
      description: 'Сельское хозяйство',
      type: 'company',
      status: 'active'
    },
    { 
      id: '5', 
      inn: '770505005', 
      name: 'ООО "Орхидея"', 
      address: 'Казань, ул. Татарстан, 15', 
      description: 'Розничная торговля',
      type: 'company',
      status: 'active'
    },
  ];
  
  // Моковые данные связей между компаниями
  export const mockConnections = [
    { source: '1', target: '2', type: 'партнерство', amount: 1000000, date: '2022-01-15' },
    { source: '1', target: '3', type: 'поставки', amount: 500000, date: '2022-03-22' },
    { source: '2', target: '4', type: 'инвестиции', amount: 2000000, date: '2021-11-30' },
    { source: '3', target: '5', type: 'сотрудничество', amount: 750000, date: '2023-02-10' },
    { source: '4', target: '5', type: 'совместные проекты', amount: 1500000, date: '2022-08-05' },
  ];
  
  // Моковые данные для графа инвестиционных связей
  export const mockGraphData = {
    nodes: mockCompanies.map(company => ({
      id: company.id,
      name: company.name,
      type: 'company',
      description: company.description,
      status: company.status
    })),
    edges: mockConnections.map(connection => ({
      source: connection.source,
      target: connection.target,
      type: connection.type,
      amount: connection.amount,
      date: connection.date
    }))
  };