// 主应用程序
class ProcessVisualization {
    constructor() {
        this.currentSection = 'overview';
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.initCharts();
        this.initProcessFlow();
        this.initMaterialBalance();
        this.setupSimulationCalculators();
        this.setupReactionAnimation();
    }
    
    // 设置事件监听器
    setupEventListeners() {
        // 导航菜单点击
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const sectionId = link.getAttribute('href').substring(1);
                this.switchSection(sectionId);
                
                // 更新活动菜单项
                document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
                link.classList.add('active');
            });
        });
        
        // 主题切换
        document.getElementById('themeToggle').addEventListener('click', () => {
            document.body.classList.toggle('dark-mode');
            const icon = document.querySelector('#themeToggle i');
            if (document.body.classList.contains('dark-mode')) {
                icon.classList.remove('fa-moon');
                icon.classList.add('fa-sun');
            } else {
                icon.classList.remove('fa-sun');
                icon.classList.add('fa-moon');
            }
        });
        
        // 全屏切换
        document.getElementById('fullscreenToggle').addEventListener('click', () => {
            if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen().catch(err => {
                    console.log(`全屏请求失败: ${err.message}`);
                });
            } else {
                if (document.exitFullscreen) {
                    document.exitFullscreen();
                }
            }
        });
        
        // 工艺流程缩放控制
        document.getElementById('zoomIn').addEventListener('click', () => this.zoomProcessFlow(1.2));
        document.getElementById('zoomOut').addEventListener('click', () => this.zoomProcessFlow(0.8));
        document.getElementById('resetView').addEventListener('click', () => this.resetProcessFlow());
        
        // 反应动画
        document.getElementById('playReaction').addEventListener('click', () => this.playReactionAnimation());
        
        // 反应器视图控制
        document.querySelectorAll('.reactor-control').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const view = e.target.dataset.view;
                this.switchReactorView(view);
            });
        });
        
        // 温度控制滑块
        document.getElementById('feedTemp').addEventListener('input', (e) => {
            document.getElementById('feedTempValue').textContent = e.target.value;
            this.updateTemperatureProfile();
        });
        
        document.getElementById('co2Ratio').addEventListener('input', (e) => {
            document.getElementById('co2RatioValue').textContent = e.target.value;
            this.updateTemperatureProfile();
        });
        
        // 敏感性分析滑块
        document.getElementById('priceSensitivity').addEventListener('input', (e) => {
            document.getElementById('priceSensitivityValue').textContent = `${e.target.value}%`;
            this.updateSensitivityAnalysis();
        });
        
        document.getElementById('co2PriceSensitivity').addEventListener('input', (e) => {
            document.getElementById('co2PriceSensitivityValue').textContent = `${e.target.value}%`;
            this.updateSensitivityAnalysis();
        });
    }
    
    // 切换章节
    switchSection(sectionId) {
        // 隐藏所有章节
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('active');
        });
        
        // 显示目标章节
        document.getElementById(sectionId).classList.add('active');
        this.currentSection = sectionId;
        
        // 如果是经济分析章节，更新图表
        if (sectionId === 'economy') {
            this.updateEconomicCharts();
        }
    }
    
    // 初始化图表
    initCharts() {
        this.initTemperatureChart();
        this.initInvestmentChart();
        this.initCostComparisonChart();
        this.initCO2ReductionChart();
        this.initOptimizationChart();
    }
    
    // 温度分布图
    initTemperatureChart() {
        const ctx = document.getElementById('temperatureProfile').getContext('2d');
        this.temperatureChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: Array.from({length: 21}, (_, i) => i * 5), // 0-100% 床层高度
                datasets: [{
                    label: '反应器温度分布',
                    data: [550, 560, 575, 590, 600, 610, 615, 620, 618, 615, 610, 605, 600, 595, 590, 585, 580, 575, 570, 565, 560],
                    borderColor: '#e74c3c',
                    backgroundColor: 'rgba(231, 76, 60, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: '反应器床层高度 (%)'
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: '温度 (°C)'
                        },
                        min: 500,
                        max: 650
                    }
                },
                plugins: {
                    legend: {
                        display: true,
                        position: 'top'
                    }
                }
            }
        });
    }
    
    // 投资构成饼图
    initInvestmentChart() {
        const ctx = document.getElementById('investmentChart').getContext('2d');
        this.investmentChart = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: ['反应工段', '分离工段', '热回收系统', '公用工程', '自控系统', '安装费用'],
                datasets: [{
                    data: [15.2, 18.5, 7.8, 9.5, 4.5, 6.0],
                    backgroundColor: [
                        '#3498db', '#2ecc71', '#e74c3c', '#f39c12', '#9b59b6', '#1abc9c'
                    ],
                    borderWidth: 2,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right',
                        labels: {
                            padding: 20,
                            usePointStyle: true
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = context.raw || 0;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = Math.round((value / total) * 100);
                                return `${label}: $${value}M (${percentage}%)`;
                            }
                        }
                    }
                }
            }
        });
    }
    
    // 成本对比条形图
    initCostComparisonChart() {
        const ctx = document.getElementById('costComparisonChart').getContext('2d');
        this.costComparisonChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['原料成本', '能耗成本', '催化剂', 'CO₂成本', '总成本'],
                datasets: [
                    {
                        label: '传统工艺',
                        data: [850, 180, 25, 0, 1055],
                        backgroundColor: 'rgba(231, 76, 60, 0.7)',
                        borderColor: '#e74c3c',
                        borderWidth: 1
                    },
                    {
                        label: 'CO₂重整工艺',
                        data: [820, 130, 30, -15, 965],
                        backgroundColor: 'rgba(46, 204, 113, 0.7)',
                        borderColor: '#2ecc71',
                        borderWidth: 1
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        grid: {
                            display: false
                        }
                    },
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: '成本 (美元/吨苯乙烯)'
                        }
                    }
                },
                plugins: {
                    legend: {
                        position: 'top'
                    }
                }
            }
        });
    }
    
    // CO₂减排效果图
    initCO2ReductionChart() {
        const ctx = document.getElementById('co2ReductionChart').getContext('2d');
        this.co2ReductionChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['CO₂消耗', 'CO₂排放减少', '其他温室气体减少'],
                datasets: [{
                    data: [40, 35, 25],
                    backgroundColor: [
                        '#2ecc71',
                        '#3498db',
                        '#f39c12'
                    ],
                    borderWidth: 2,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '60%',
                plugins: {
                    legend: {
                        position: 'bottom'
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `${context.label}: ${context.raw}%`;
                            }
                        }
                    }
                }
            }
        });
    }
    
    // 参数优化图
    initOptimizationChart() {
        const ctx = document.getElementById('optimizationChart').getContext('2d');
        this.optimizationChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['2.0', '2.5', '3.0', '3.5', '4.0', '4.5', '5.0'],
                datasets: [
                    {
                        label: '乙苯转化率',
                        data: [58.2, 61.5, 65.2, 64.8, 63.5, 62.1, 60.3],
                        borderColor: '#3498db',
                        backgroundColor: 'rgba(52, 152, 219, 0.1)',
                        borderWidth: 2,
                        fill: true,
                        yAxisID: 'y'
                    },
                    {
                        label: '苯乙烯选择性',
                        data: [82.1, 83.5, 85.5, 85.2, 84.6, 83.8, 82.5],
                        borderColor: '#2ecc71',
                        backgroundColor: 'rgba(46, 204, 113, 0.1)',
                        borderWidth: 2,
                        fill: true,
                        yAxisID: 'y1'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: 'CO₂/EB摩尔比'
                        }
                    },
                    y: {
                        type: 'linear',
                        display: true,
                        position: 'left',
                        title: {
                            display: true,
                            text: '转化率 (%)'
                        },
                        min: 50,
                        max: 70
                    },
                    y1: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        title: {
                            display: true,
                            text: '选择性 (%)'
                        },
                        min: 80,
                        max: 90,
                        grid: {
                            drawOnChartArea: false
                        }
                    }
                },
                plugins: {
                    legend: {
                        position: 'top'
                    }
                }
            }
        });
    }
    
    // 初始化工艺流程图
    initProcessFlow() {
        const svg = d3.select('#processFlow');
        const width = document.querySelector('.process-flow-container').clientWidth;
        const height = 600;
        
        svg.attr('width', width).attr('height', height);
        
        // 定义工艺流程节点
        const nodes = [
            { id: 'feed', name: '新鲜乙苯', type: 'input', x: 50, y: 300 },
            { id: 'co2', name: 'CO₂进料', type: 'input', x: 50, y: 200 },
            { id: 'mixer', name: '混合器', type: 'equipment', x: 150, y: 250 },
            { id: 'heater', name: '进料加热炉', type: 'heater', x: 250, y: 250 },
            { id: 'reactor', name: '重整反应器', type: 'reactor', x: 400, y: 250 },
            { id: 'hx1', name: '废热锅炉', type: 'heatExchanger', x: 550, y: 200 },
            { id: 'hx2', name: '进料预热器', type: 'heatExchanger', x: 550, y: 300 },
            { id: 'quench', name: '急冷塔', type: 'column', x: 700, y: 250 },
            { id: 'separator', name: '三相分离器', type: 'separator', x: 850, y: 250 },
            { id: 'column1', name: '苯塔', type: 'column', x: 1000, y: 150 },
            { id: 'column2', name: '乙苯塔', type: 'column', x: 1000, y: 250 },
            { id: 'column3', name: '苯乙烯塔', type: 'column', x: 1000, y: 350 },
            { id: 'recycle', name: 'CO₂循环', type: 'recycle', x: 700, y: 100 },
            { id: 'product1', name: '苯乙烯产品', type: 'output', x: 1150, y: 350 },
            { id: 'product2', name: '苯产品', type: 'output', x: 1150, y: 150 },
            { id: 'recycleEB', name: '循环乙苯', type: 'recycle', x: 1150, y: 450 },
            { id: 'fuel', name: '燃料气', type: 'output', x: 950, y: 50 }
        ];
        
        // 定义连接线
        const links = [
            { source: 'feed', target: 'mixer' },
            { source: 'co2', target: 'mixer' },
            { source: 'mixer', target: 'heater' },
            { source: 'heater', target: 'reactor' },
            { source: 'reactor', target: 'hx1' },
            { source: 'reactor', target: 'hx2' },
            { source: 'hx1', target: 'hx2' },
            { source: 'hx2', target: 'quench' },
            { source: 'quench', target: 'separator' },
            { source: 'separator', target: 'column1' },
            { source: 'separator', target: 'column2' },
            { source: 'column2', target: 'column3' },
            { source: 'column1', target: 'product2' },
            { source: 'column3', target: 'product1' },
            { source: 'column2', target: 'recycleEB' },
            { source: 'separator', target: 'recycle' },
            { source: 'recycle', target: 'mixer' },
            { source: 'recycle', target: 'fuel' }
        ];
        
        // 绘制连接线
        svg.selectAll('.link')
            .data(links)
            .enter()
            .append('path')
            .attr('class', 'link')
            .attr('d', d => {
                const source = nodes.find(n => n.id === d.source);
                const target = nodes.find(n => n.id === d.target);
                return `M ${source.x},${source.y} L ${target.x},${target.y}`;
            })
            .attr('fill', 'none')
            .attr('stroke', '#3498db')
            .attr('stroke-width', 2)
            .attr('marker-end', 'url(#arrowhead)');
        
        // 绘制节点
        const nodeGroups = svg.selectAll('.node')
            .data(nodes)
            .enter()
            .append('g')
            .attr('class', d => `node node-${d.type}`)
            .attr('transform', d => `translate(${d.x}, ${d.y})`)
            .attr('cursor', 'pointer')
            .on('mouseover', function(event, d) {
                d3.select(this).select('circle').transition().duration(200).attr('r', 25);
                d3.select(this).select('text').transition().duration(200).attr('font-weight', 'bold');
                
                // 显示节点信息
                showNodeInfo(d);
            })
            .on('mouseout', function(event, d) {
                d3.select(this).select('circle').transition().duration(200).attr('r', 20);
                d3.select(this).select('text').transition().duration(200).attr('font-weight', 'normal');
                
                // 隐藏节点信息
                hideNodeInfo();
            })
            .on('click', function(event, d) {
                // 高亮相关连接线
                highlightConnections(d.id);
            });
        
        // 节点圆圈
        nodeGroups.append('circle')
            .attr('r', 20)
            .attr('fill', d => {
                switch(d.type) {
                    case 'input': return '#2ecc71';
                    case 'output': return '#e74c3c';
                    case 'recycle': return '#f39c12';
                    default: return '#3498db';
                }
            })
            .attr('stroke', '#fff')
            .attr('stroke-width', 2);
        
        // 节点图标
        nodeGroups.append('text')
            .attr('text-anchor', 'middle')
            .attr('dy', 4)
            .attr('fill', '#fff')
            .attr('font-size', '12px')
            .text(d => {
                const icons = {
                    'input': '↓',
                    'output': '↑',
                    'reactor': '⚗',
                    'heater': '🔥',
                    'column': '⇅',
                    'separator': '⇶',
                    'heatExchanger': '⇄',
                    'equipment': '◉',
                    'recycle': '↺'
                };
                return icons[d.type] || '◉';
            });
        
        // 节点标签
        nodeGroups.append('text')
            .attr('text-anchor', 'middle')
            .attr('dy', 35)
            .attr('fill', d => document.body.classList.contains('dark-mode') ? '#ecf0f1' : '#2c3e50')
            .attr('font-size', '10px')
            .attr('font-weight', 'bold')
            .text(d => d.name);
        
        // 添加箭头标记
        svg.append('defs').append('marker')
            .attr('id', 'arrowhead')
            .attr('viewBox', '0 -5 10 10')
            .attr('refX', 25)
            .attr('refY', 0)
            .attr('markerWidth', 6)
            .attr('markerHeight', 6)
            .attr('orient', 'auto')
            .append('path')
            .attr('d', 'M0,-5L10,0L0,5')
            .attr('fill', '#3498db');
        
        // 显示节点信息的函数
        function showNodeInfo(node) {
            const infoDiv = document.createElement('div');
            infoDiv.className = 'node-info';
            infoDiv.innerHTML = `
                <h4>${node.name}</h4>
                <p>类型: ${getNodeTypeName(node.type)}</p>
                ${getNodeDetails(node.id)}
            `;
            infoDiv.style.position = 'absolute';
            infoDiv.style.left = `${node.x + 30}px`;
            infoDiv.style.top = `${node.y}px`;
            infoDiv.style.background = 'rgba(255, 255, 255, 0.95)';
            infoDiv.style.padding = '10px';
            infoDiv.style.borderRadius = '5px';
            infoDiv.style.boxShadow = '0 2px 10px rgba(0,0,0,0.2)';
            infoDiv.style.zIndex = '1000';
            infoDiv.style.maxWidth = '200px';
            
            if (document.body.classList.contains('dark-mode')) {
                infoDiv.style.background = 'rgba(44, 62, 80, 0.95)';
                infoDiv.style.color = '#ecf0f1';
            }
            
            document.querySelector('.process-flow-container').appendChild(infoDiv);
        }
        
        function hideNodeInfo() {
            const infoDiv = document.querySelector('.node-info');
            if (infoDiv) {
                infoDiv.remove();
            }
        }
        
        function getNodeTypeName(type) {
            const typeNames = {
                'input': '原料进料',
                'output': '产品输出',
                'reactor': '反应器',
                'heater': '加热器',
                'column': '精馏塔',
                'separator': '分离器',
                'heatExchanger': '换热器',
                'equipment': '设备',
                'recycle': '循环流股'
            };
            return typeNames[type] || type;
        }
        
        function getNodeDetails(id) {
            const details = {
                'feed': '<p>温度: 25°C<br>压力: 0.5 MPa<br>流量: 1000 kmol/h</p>',
                'co2': '<p>温度: 25°C<br>压力: 1.2 MPa<br>流量: 3000 kmol/h</p>',
                'reactor': '<p>类型: 列管式固定床<br>温度: 600°C<br>压力: 0.4 MPa<br>转化率: 65.2%</p>',
                'column1': '<p>名称: 苯塔<br>理论板: 35<br>压力: 常压<br>产品: 苯</p>',
                'column2': '<p>名称: 乙苯塔<br>理论板: 50<br>压力: 30 kPa<br>产品: 循环乙苯</p>',
                'column3': '<p>名称: 苯乙烯塔<br>理论板: 60<br>压力: 15 kPa<br>产品: 苯乙烯(99.7%)</p>'
            };
            return details[id] || '<p>点击查看更多信息</p>';
        }
        
        function highlightConnections(nodeId) {
            // 重置所有连接线颜色
            svg.selectAll('.link')
                .attr('stroke', '#3498db')
                .attr('stroke-width', 2);
            
            // 高亮与该节点相关的连接线
            const connectedLinks = links.filter(link => 
                link.source === nodeId || link.target === nodeId
            );
            
            connectedLinks.forEach(link => {
                svg.selectAll('.link')
                    .filter(d => d.source === link.source && d.target === link.target)
                    .attr('stroke', '#e74c3c')
                    .attr('stroke-width', 3);
            });
            
            // 2秒后重置
            setTimeout(() => {
                svg.selectAll('.link')
                    .attr('stroke', '#3498db')
                    .attr('stroke-width', 2);
            }, 2000);
        }
        
        // 保存节点和连接数据供缩放使用
        this.flowNodes = nodes;
        this.flowLinks = links;
        this.flowSvg = svg;
        this.flowScale = 1;
    }
    
    // 工艺流程缩放
    zoomProcessFlow(factor) {
        this.flowScale *= factor;
        this.flowSvg.selectAll('.node, .link')
            .attr('transform', `scale(${this.flowScale})`);
    }
    
    resetProcessFlow() {
        this.flowScale = 1;
        this.flowSvg.selectAll('.node, .link')
            .attr('transform', 'scale(1)');
    }
    
    // 初始化物料平衡表
    initMaterialBalance() {
        const tableBody = document.getElementById('materialBalanceTable');
        const materials = [
            { name: '乙苯(EB)', feed: 10600, styrene: 32, benzene: 53, recycle: 3620, fuel: 0 },
            { name: '苯乙烯(ST)', feed: 0, styrene: 5200, benzene: 21, recycle: 187, fuel: 0 },
            { name: '苯(BEN)', feed: 0, styrene: 21, benzene: 6100, recycle: 52, fuel: 0 },
            { name: 'CO₂', feed: 13200, styrene: 0, benzene: 0, recycle: 0, fuel: 1320 },
            { name: 'CO', feed: 0, styrene: 0, benzene: 0, recycle: 0, fuel: 1456 },
            { name: 'H₂O', feed: 0, styrene: 0, benzene: 0, recycle: 0, fuel: 936 },
            { name: '总计', feed: 23800, styrene: 5253, benzene: 6174, recycle: 3859, fuel: 3712 }
        ];
        
        materials.forEach(material => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${material.name}</td>
                <td>${material.feed.toLocaleString()}</td>
                <td>${material.styrene.toLocaleString()}</td>
                <td>${material.benzene.toLocaleString()}</td>
                <td>${material.recycle.toLocaleString()}</td>
                <td>${material.fuel.toLocaleString()}</td>
            `;
            tableBody.appendChild(row);
        });
    }
    
    // 更新温度分布图
    updateTemperatureProfile() {
        const temp = parseInt(document.getElementById('feedTemp').value);
        const ratio = parseFloat(document.getElementById('co2Ratio').value);
        
        // 模拟不同条件下的温度分布
        const baseProfile = [550, 560, 575, 590, 600, 610, 615, 620, 618, 615, 610, 605, 600, 595, 590, 585, 580, 575, 570, 565, 560];
        
        // 根据温度和比例调整温度分布
        const adjustedProfile = baseProfile.map((t, i) => {
            let adjustment = 0;
            adjustment += (temp - 600) * 0.5; // 温度影响
            adjustment += (ratio - 3) * 5; // CO₂/EB比影响
            
            // 模拟温度分布形状变化
            if (i < 5) adjustment *= 0.7; // 入口区域
            else if (i > 15) adjustment *= 0.8; // 出口区域
            
            return Math.min(Math.max(t + adjustment, 500), 650);
        });
        
        this.temperatureChart.data.datasets[0].data = adjustedProfile;
        this.temperatureChart.update();
        
        // 更新工艺指标
        this.updateProcessMetrics(temp, ratio);
    }
    
    // 更新工艺指标
    updateProcessMetrics(temp, ratio) {
        // 模拟计算新的工艺指标
        const baseConversion = 65.2;
        const baseSelectivity = 85.5;
        const baseCO2Conversion = 31.8;
        const baseEnergySave = 28.3;
        
        // 温度影响因子
        const tempEffect = (temp - 600) * 0.1;
        // 比例影响因子
        const ratioEffect = (ratio - 3) * 2;
        
        const newConversion = Math.max(50, Math.min(80, baseConversion + tempEffect + ratioEffect));
        const newSelectivity = Math.max(80, Math.min(90, baseSelectivity - tempEffect * 0.5 + ratioEffect * 0.3));
        const newCO2Conversion = Math.max(20, Math.min(50, baseCO2Conversion + tempEffect * 0.3 + ratioEffect * 1.5));
        const newEnergySave = Math.max(20, Math.min(35, baseEnergySave - tempEffect * 0.2 + ratioEffect * 0.5));
        
        // 更新显示
        document.getElementById('conversionRate').textContent = `${newConversion.toFixed(1)}%`;
        document.getElementById('selectivity').textContent = `${newSelectivity.toFixed(1)}%`;
        document.getElementById('co2Conversion').textContent = `${newCO2Conversion.toFixed(1)}%`;
        document.getElementById('energySave').textContent = `${newEnergySave.toFixed(1)}%`;
        
        // 更新进度条
        document.querySelectorAll('.progress-bar').forEach((bar, index) => {
            const values = [newConversion, newSelectivity, newCO2Conversion, newEnergySave];
            bar.style.width = `${values[index]}%`;
        });
        
        // 更新计算器结果
        document.getElementById('calcConversion').textContent = `${newConversion.toFixed(1)}%`;
        document.getElementById('calcSelectivity').textContent = `${newSelectivity.toFixed(1)}%`;
        document.getElementById('calcCO2Conversion').textContent = `${newCO2Conversion.toFixed(1)}%`;
    }
    
    // 设置模拟计算器
    setupSimulationCalculators() {
        document.getElementById('calculateBtn').addEventListener('click', () => {
            const temp = parseFloat(document.getElementById('tempInput').value);
            const pressure = parseFloat(document.getElementById('pressureInput').value);
            const ratio = parseFloat(document.getElementById('ratioInput').value);
            
            // 调用模拟计算函数
            this.simulateProcess(temp, pressure, ratio);
        });
    }
    
    // 模拟工艺计算
    simulateProcess(temp, pressure, ratio) {
        // 这里应该是与后台API交互进行实际计算
        // 目前使用模拟数据
        
        // 模拟温度对转化率的影响
        const tempEffect = (temp - 600) * 0.15;
        // 模拟压力对转化率的影响
        const pressureEffect = (0.4 - pressure) * 10;
        // 模拟比例对转化率的影响
        const ratioEffect = (ratio - 3) * 2.5;
        
        const conversion = Math.max(50, Math.min(80, 65.2 + tempEffect + pressureEffect + ratioEffect));
        const selectivity = Math.max(80, Math.min(90, 85.5 - tempEffect * 0.3 + ratioEffect * 0.4));
        const co2Conversion = Math.max(20, Math.min(50, 31.8 + tempEffect * 0.2 + ratioEffect * 1.8));
        
        // 显示结果
        document.getElementById('calcConversion').textContent = `${conversion.toFixed(1)}%`;
        document.getElementById('calcSelectivity').textContent = `${selectivity.toFixed(1)}%`;
        document.getElementById('calcCO2Conversion').textContent = `${co2Conversion.toFixed(1)}%`;
        
        // 显示成功消息
        this.showNotification('计算完成！已更新工艺参数。', 'success');
    }
    
    // 设置反应动画
    setupReactionAnimation() {
        // 这里可以添加更复杂的反应动画
    }
    
    playReactionAnimation() {
        const molecules = document.querySelectorAll('.molecule');
        const playBtn = document.getElementById('playReaction');
        const icon = playBtn.querySelector('i');
        
        // 切换按钮状态
        playBtn.disabled = true;
        icon.classList.remove('fa-play');
        icon.classList.add('fa-spinner', 'fa-spin');
        
        // 动画序列
        setTimeout(() => {
            molecules[0].classList.add('pulse');
        }, 500);
        
        setTimeout(() => {
            molecules[0].classList.remove('pulse');
            molecules[1].classList.add('pulse');
        }, 1500);
        
        setTimeout(() => {
            molecules[1].classList.remove('pulse');
            molecules[2].classList.add('pulse');
        }, 2500);
        
        setTimeout(() => {
            molecules[2].classList.remove('pulse');
            molecules[3].classList.add('pulse');
        }, 3500);
        
        setTimeout(() => {
            molecules[3].classList.remove('pulse');
            molecules[4].classList.add('pulse');
        }, 4500);
        
        setTimeout(() => {
            molecules[4].classList.remove('pulse');
            
            // 恢复按钮状态
            playBtn.disabled = false;
            icon.classList.remove('fa-spinner', 'fa-spin');
            icon.classList.add('fa-play');
            
            this.showNotification('反应动画演示完成！', 'success');
        }, 5500);
    }
    
    // 切换反应器视图
    switchReactorView(view) {
        const reactor3d = document.getElementById('reactor3d');
        
        // 移除所有视图类
        reactor3d.classList.remove('front-view', 'top-view', 'section-view');
        
        // 添加当前视图类
        reactor3d.classList.add(`${view}-view`);
        
        // 更新3D模型显示
        const tubes = reactor3d.querySelector('.reactor-tubes');
        const catalyst = reactor3d.querySelector('.catalyst-bed');
        
        switch(view) {
            case 'front':
                tubes.style.transform = 'rotateX(0deg)';
                catalyst.style.opacity = '0.3';
                break;
            case 'top':
                tubes.style.transform = 'rotateX(90deg)';
                catalyst.style.opacity = '0.1';
                break;
            case 'section':
                tubes.style.transform = 'rotateX(0deg) scaleX(0.7)';
                catalyst.style.opacity = '0.5';
                break;
        }
        
        this.showNotification(`已切换到${getViewName(view)}视图`, 'info');
        
        function getViewName(view) {
            const names = {
                'front': '前',
                'top': '俯',
                'section': '剖'
            };
            return names[view] || view;
        }
    }
    
    // 更新经济图表
    updateEconomicCharts() {
        // 确保图表正确显示
        setTimeout(() => {
            if (this.investmentChart) this.investmentChart.resize();
            if (this.costComparisonChart) this.costComparisonChart.resize();
            if (this.optimizationChart) this.optimizationChart.resize();
        }, 100);
    }
    
    // 更新敏感性分析
    updateSensitivityAnalysis() {
        const priceChange = parseInt(document.getElementById('priceSensitivity').value);
        const co2PriceChange = parseInt(document.getElementById('co2PriceSensitivity').value);
        
        // 模拟敏感性分析计算
        const baseIRR = 18.2;
        const baseNPV = 125;
        
        // 价格变化影响
        const priceImpact = priceChange * 0.15;
        // CO₂价格变化影响
        const co2PriceImpact = co2PriceChange * 0.08;
        
        const newIRR = baseIRR + priceImpact + co2PriceImpact;
        const newNPV = baseNPV + (priceChange * 0.5) + (co2PriceChange * 0.3);
        
        // 更新显示
        document.getElementById('irrImpact').textContent = `${(newIRR - baseIRR).toFixed(1)}%`;
        document.getElementById('npvImpact').textContent = `$${(newNPV - baseNPV).toFixed(1)}M`;
    }
    
    // 显示通知
    showNotification(message, type = 'info') {
        // 移除现有的通知
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }
        
        // 创建新通知
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
                <span>${message}</span>
            </div>
            <button class="notification-close"><i class="fas fa-times"></i></button>
        `;
        
        // 添加到页面
        document.body.appendChild(notification);
        
        // 添加样式
        notification.style.position = 'fixed';
        notification.style.top = '20px';
        notification.style.right = '20px';
        notification.style.padding = '15px 20px';
        notification.style.background = type === 'success' ? '#2ecc71' : type === 'error' ? '#e74c3c' : '#3498db';
        notification.style.color = 'white';
        notification.style.borderRadius = '5px';
        notification.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
        notification.style.display = 'flex';
        notification.style.alignItems = 'center';
        notification.style.justifyContent = 'space-between';
        notification.style.zIndex = '2000';
        notification.style.minWidth = '300px';
        notification.style.maxWidth = '400px';
        notification.style.animation = 'slideInRight 0.3s ease';
        
        // 添加动画关键帧
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideInRight {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            
            @keyframes slideOutRight {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
        
        // 关闭按钮事件
        notification.querySelector('.notification-close').addEventListener('click', () => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        });
        
        // 3秒后自动消失
        setTimeout(() => {
            if (notification.parentNode) {
                notification.style.animation = 'slideOutRight 0.3s ease';
                setTimeout(() => notification.remove(), 300);
            }
        }, 3000);
    }
}

// 页面加载完成后初始化应用程序
document.addEventListener('DOMContentLoaded', () => {
    const app = new ProcessVisualization();
    
    // 添加一些额外的CSS
    const extraStyles = document.createElement('style');
    extraStyles.textContent = `
        .front-view .reactor-tubes {
            transform: rotateX(0deg);
        }
        
        .top-view .reactor-tubes {
            transform: rotateX(90deg);
        }
        
        .section-view .reactor-tubes {
            transform: rotateX(0deg) scaleX(0.7);
        }
        
        .notification-content {
            display: flex;
            align-items: center;
            gap: 10px;
        }
        
        .notification-close {
            background: none;
            border: none;
            color: white;
            cursor: pointer;
            padding: 0;
            margin-left: 15px;
        }
        
        .temp-controls, .sensitivity-controls {
            margin-top: 20px;
        }
        
        .control-group {
            display: flex;
            align-items: center;
            margin-bottom: 15px;
        }
        
        .control-group label {
            min-width: 150px;
        }
        
        .control-group input[type="range"] {
            flex-grow: 1;
            margin: 0 10px;
        }
        
        .control-group span {
            min-width: 40px;
            text-align: right;
        }
    `;
    document.head.appendChild(extraStyles);
    
    // 添加一些示例数据更新
    setTimeout(() => {
        app.showNotification('工艺流程展示系统加载完成！', 'success');
    }, 1000);
});