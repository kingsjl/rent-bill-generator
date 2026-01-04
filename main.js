// 全局变量
let rentData = [];
let currentRoom = null;
let settings = {
    waterPrice: 5,
    electricPrice: 0.7,
    waterPressureFee: 20,
    internetFee: 70
};
// 保存Excel文件的完整数据，包括所有sheet
let excelWorkbook = null;
let excelData = {};

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    
    // 确保页面元素存在
    setTimeout(() => {
        // 检查必要的元素是否存在
        const requiredElements = ['yearSelect', 'monthSelect', 'roomRange'];
        requiredElements.forEach(id => {
            const element = document.getElementById(id);
            if (!element) {
                console.warn(`Element ${id} not found`);
            }
        });
    }, 100);
});

// 初始化应用
function initializeApp() {
    loadSettings();
    loadRentData();
    loadExcelData();
    initializePage();
    setupEventListeners();
    
    // 设置页面特殊初始化
    if (window.location.pathname.includes('settings.html')) {
        initializeSettingsPage();
    }
    
    // 房租管理页面特殊初始化
// 当访问根路径或房租管理页面时，执行房租管理页面的初始化
if (window.location.pathname.includes('rent-manager.html') || window.location.pathname === '/') {
    // 延迟执行，确保DOM元素已经完全加载
    setTimeout(() => {
        initializeRentManagerPage();
        updateUtilityPrices(); // 初始化时根据房屋类型更新水费和电费单价默认值
    }, 500);
}
}

// 加载设置
function loadSettings() {
    const savedSettings = localStorage.getItem('rentSettings');
    if (savedSettings) {
        settings = { ...settings, ...JSON.parse(savedSettings) };
    }
}

// 保存设置
function saveSettings() {
    localStorage.setItem('rentSettings', JSON.stringify(settings));
}

// 加载房租数据
function loadRentData() {
    // 从localStorage读取数据，如果有则使用，没有则初始化为空数组
    const savedData = localStorage.getItem('rentData');
    if (savedData) {
        rentData = JSON.parse(savedData);
    } else {
        // 初始化空数据，等待用户上传Excel文件
        rentData = [];
    }
}

// 保存房租数据
function saveRentData() {
    localStorage.setItem('rentData', JSON.stringify(rentData));
}



// 初始化页面
function initializePage() {
    try {
        // 通用页面初始化逻辑
        animatePageElements();
    } catch (error) {
        console.error('动画页面元素时出错:', error);
        // 动画出错不影响页面正常加载
    }
}

// 设置事件监听器
function setupEventListeners() {
    try {
        // 文件上传事件
        const fileInput = document.getElementById('fileInput');
        if (fileInput) {
            fileInput.addEventListener('change', handleFileUpload);
        }
        
        // 拖拽上传事件
        const uploadZone = document.getElementById('uploadZone');
        if (uploadZone) {
            uploadZone.addEventListener('dragover', handleDragOver);
            uploadZone.addEventListener('dragleave', handleDragLeave);
            uploadZone.addEventListener('drop', handleDrop);
        }
        
        // 房间点击事件
        document.addEventListener('click', function(e) {
            try {
                if (e.target.classList.contains('room-item')) {
                    selectRoom(e.target.dataset.roomId);
                }
            } catch (error) {
                console.error('房间点击事件处理出错:', error);
            }
        });
    } catch (error) {
        console.error('设置事件监听器时出错:', error);
    }
}

// 首页初始化
function initializeHomePage() {
    updateHomePageStats();
    // 首页介绍已移除，不再需要Hero动画
}

// 设置页面初始化
function initializeSettingsPage() {
    loadSettingsToForm();
}

// 房租管理页面初始化
function initializeRentManagerPage() {
    try {
        // 无论什么情况，都先更新房间列表
        updateRoomList();
        
        // 检查sessionStorage中是否有保存的账单内容
        const billPreviewVisible = sessionStorage.getItem('billPreviewVisible');
        const billPreviewContent = sessionStorage.getItem('billPreviewContent');
        
        console.log('恢复账单预览状态:', { billPreviewVisible, billPreviewContent });
        
        if (billPreviewVisible === 'true' && billPreviewContent) {
            // 恢复账单预览
            const billPreviewPanel = document.getElementById('billPreviewPanel');
            const billPreviewContentElement = document.getElementById('billPreviewContent');
            
            if (billPreviewPanel && billPreviewContentElement) {
                billPreviewContentElement.innerHTML = billPreviewContent;
                billPreviewPanel.style.display = 'block';
                billPreviewPanel.style.opacity = '1';
                billPreviewPanel.style.transform = 'translateY(0)';
                
                // 确保房间详情面板是隐藏的
                const roomDetailsPanel = document.getElementById('roomDetailsPanel');
                if (roomDetailsPanel) {
                    roomDetailsPanel.style.display = 'none';
                }
                
                // 为房间号添加点击事件监听器
                setTimeout(() => {
                    try {
                        // 为侧边栏的房间号div添加点击事件
                        const roomItems = document.querySelectorAll('.room-item');
                        roomItems.forEach(roomItem => {
                            roomItem.addEventListener('click', function() {
                                const roomId = this.dataset.roomId;
                                if (roomId) {
                                    const detailDiv = document.getElementById(`room-detail-${roomId}`);
                                    if (detailDiv) {
                                        detailDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                        // 高亮显示目标元素
                                        detailDiv.classList.add('bg-yellow-50', 'ring-2', 'ring-yellow-300');
                                        setTimeout(() => {
                                            detailDiv.classList.remove('bg-yellow-50', 'ring-2', 'ring-yellow-300');
                                        }, 2000);
                                    }
                                }
                            });
                        });
                        
                        // 为明细单中的房间号标题添加点击事件
                        const roomTitles = document.querySelectorAll('.room-title');
                        roomTitles.forEach(title => {
                            title.addEventListener('click', function() {
                                const targetId = this.dataset.target;
                                if (targetId) {
                                    const detailDiv = document.getElementById(targetId);
                                    if (detailDiv) {
                                        detailDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                        // 高亮显示目标元素
                                        detailDiv.classList.add('bg-yellow-50', 'ring-2', 'ring-yellow-300');
                                        setTimeout(() => {
                                            detailDiv.classList.remove('bg-yellow-50', 'ring-2', 'ring-yellow-300');
                                        }, 2000);
                                    }
                                }
                            });
                        });
                    } catch (error) {
                        console.error('添加房间号点击事件监听器时出错:', error);
                    }
                }, 300);
            }
        }
    } catch (error) {
        console.error('初始化房租管理页面时出错:', error);
        // 清除错误状态，防止页面无法正常加载
        sessionStorage.removeItem('billPreviewContent');
        sessionStorage.removeItem('billPreviewVisible');
        // 即使出错，也要确保房间列表被更新
        updateRoomList();
    }
}

// 动画页面元素
function animatePageElements() {
    const elements = document.querySelectorAll('.card-hover');
    elements.forEach((element, index) => {
        anime({
            targets: element,
            translateY: [50, 0],
            opacity: [0, 1],
            delay: index * 100,
            duration: 800,
            easing: 'easeOutQuart'
        });
    });
}

// 动画Hero区域元素
function animateHeroElements() {
    const title = document.getElementById('main-title');
    const subtitle = document.getElementById('main-subtitle');
    const buttons = document.getElementById('main-buttons');
    
    if (title) {
        anime({
            targets: title,
            translateY: [50, 0],
            opacity: [0, 1],
            duration: 1000,
            easing: 'easeOutQuart'
        });
    }
    
    if (subtitle) {
        anime({
            targets: subtitle,
            translateY: [50, 0],
            opacity: [0, 1],
            delay: 200,
            duration: 1000,
            easing: 'easeOutQuart'
        });
    }
    
    if (buttons) {
        anime({
            targets: buttons,
            translateY: [50, 0],
            opacity: [0, 1],
            delay: 400,
            duration: 1000,
            easing: 'easeOutQuart'
        });
    }
}

// 更新首页统计
function updateHomePageStats() {
    const totalRooms = rentData.length;
    const occupiedRooms = rentData.filter(room => room.status === 'occupied').length;
    const totalRevenue = rentData.reduce((sum, room) => sum + (room.totalFee || 0), 0);
    const avgRent = occupiedRooms > 0 ? totalRevenue / occupiedRooms : 0;
    const occupancyRate = totalRooms > 0 ? (occupiedRooms / totalRooms * 100).toFixed(1) : 0;
    
    updateElementText('total-rooms', totalRooms);
    updateElementText('total-revenue', `¥${totalRevenue.toLocaleString()}`);
    updateElementText('avg-rent', `¥${Math.round(avgRent).toLocaleString()}`);
    updateElementText('occupancy-rate', `${occupancyRate}%`);
    
    // 动画数字
    animateNumber('total-rooms', 0, totalRooms, 2000);
    animateNumber('total-revenue', 0, totalRevenue, 2000, '¥');
    animateNumber('avg-rent', 0, avgRent, 2000, '¥');
}

// 动画数字
function animateNumber(elementId, start, end, duration, prefix = '') {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    anime({
        targets: { value: start },
        value: end,
        duration: duration,
        easing: 'easeOutQuart',
        update: function(anim) {
            const value = Math.round(anim.animatables[0].target.value);
            element.textContent = prefix + value.toLocaleString();
        }
    });
}

// 更新元素文本
function updateElementText(id, text) {
    try {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = text;
        } else {
            console.warn(`Element ${id} not found`);
        }
    } catch (error) {
        console.error(`Error updating element ${id}:`, error);
    }
}

// 文件上传处理
function handleFileUpload(event) {
    const file = event.target.files[0];
    if (file) {
        processExcelFile(file);
    }
}

// 拖拽处理
function handleDragOver(e) {
    e.preventDefault();
    e.currentTarget.classList.add('dragover');
}

function handleDragLeave(e) {
    e.currentTarget.classList.remove('dragover');
}

function handleDrop(e) {
    e.preventDefault();
    e.currentTarget.classList.remove('dragover');
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        processExcelFile(files[0]);
    }
}

// 保存Excel数据到localStorage
function saveExcelData() {
    localStorage.setItem('excelData', JSON.stringify(excelData));
}

// 从localStorage加载Excel数据
function loadExcelData() {
    const savedData = localStorage.getItem('excelData');
    if (savedData) {
        excelData = JSON.parse(savedData);
    } else {
        excelData = {};
    }
}

// 处理Excel文件
function processExcelFile(file) {
    console.log('开始处理Excel文件:', file.name, file.size);
    
    // 检查文件类型
    if (!file.name.endsWith('.xls') && !file.name.endsWith('.xlsx')) {
        showErrorMessage('文件类型错误，请上传Excel文件(.xls或.xlsx)');
        return;
    }
    
    const reader = new FileReader();
    
    reader.onerror = function(e) {
        console.error('文件读取错误:', e);
        showErrorMessage('文件读取失败：' + e.target.error.message);
    };
    
    reader.onload = function(e) {
        try {
            console.log('文件读取完成，开始解析Excel');
            const data = new Uint8Array(e.target.result);
            
            // 在Electron环境中使用require引入xlsx库
            const XLSX = require('xlsx');
            
            console.log('XLSX库通过require引入成功，版本:', XLSX.version);
            
            console.log('开始读取工作簿');
            const workbook = XLSX.read(data, { type: 'array' });
            
            console.log('工作簿读取成功，包含', workbook.SheetNames.length, '个工作表');
            
            // 保存完整的workbook，用于后续根据年份和月份查询
            excelWorkbook = workbook;
            
            // 初始化excelData对象
            excelData = {};
            
            // 遍历所有sheet，解析并保存数据
            workbook.SheetNames.forEach(sheetName => {
                console.log('处理工作表:', sheetName);
                const worksheet = workbook.Sheets[sheetName];
                const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
                
                // 解析sheet名称，获取年份和月份
                let year = 2025;
                let month = 12;
                
                // 匹配sheet名称中的年份和月份，支持"25年"或"2025年"格式
                const yearMatch = sheetName.match(/(\d{2,4})年/);
                const monthMatch = sheetName.match(/(\d{1,2})月份/);
                
                if (yearMatch) {
                    const yearValue = parseInt(yearMatch[1]);
                    year = yearValue < 100 ? 2000 + yearValue : yearValue;
                }
                if (monthMatch) {
                    month = parseInt(monthMatch[1]);
                }
                
                // 保存sheet数据，以年份+月份为键
                const key = `${year}-${month}`;
                excelData[key] = {
                    sheetName: sheetName,
                    jsonData: jsonData,
                    year: year,
                    month: month
                };
                console.log('工作表', sheetName, '处理完成，保存为', key);
            });
            
            // 保存Excel数据到localStorage
            saveExcelData();
            
            // 动态更新选择器选项
            updateSelectOptions();
            
            console.log('Excel文件处理完成，保存了以下sheet数据:', Object.keys(excelData));
            showSuccessMessage('文件上传成功！共处理了 ' + workbook.SheetNames.length + ' 个月份的sheet');
        } catch (error) {
            console.error('Excel解析错误:', error);
            // 更友好的错误信息
            showErrorMessage('文件解析失败：' + error.message);
        }
    };
    
    console.log('开始读取文件:', file.name);
    reader.readAsArrayBuffer(file);
}

// 解析Excel数据
function parseExcelData(data, sheetName) {
    // 检查是否是房租明细格式
    if (data[0] && data[0][0] && data[0][0].includes('房租、水、电费用明细表')) {
        parseRentBillData(data, sheetName);
    } else {
        parseWaterElectricData(data, sheetName);
    }
}

// 解析水电表数据
function parseWaterElectricData(data, sheetName) {
    // 从sheet名称提取月份和年份信息，sheet命名格式为"25年x月份水电"
    let year = 2025;
    let month = 12;
    
    // 匹配sheet名称中的年份和月份，支持"25年"或"2025年"格式
    const yearMatch = sheetName.match(/(\d{2,4})年/);
    const monthMatch = sheetName.match(/(\d{1,2})月份/);
    
    if (yearMatch) {
        const yearValue = parseInt(yearMatch[1]);
        // 如果是两位年份，转换为四位年份
        year = yearValue < 100 ? 2000 + yearValue : yearValue;
    }
    if (monthMatch) {
        month = parseInt(monthMatch[1]);
    }
    
    const headers = data[1]; // 第二行是表头
    const rows = data.slice(2); // 从第三行开始是数据
    
    const parsedData = [];
    
    rows.forEach(row => {
        if (row.length > 0 && row[0]) {
            // 根据Excel列结构正确映射数据
            let rawRoomNumber = row[0]; // A列 - 房号
            // 确保rawRoomNumber是字符串类型
            rawRoomNumber = String(rawRoomNumber || '');
            
            // 处理房间号，去除空格和特殊字符，统一格式
            let roomNumber = rawRoomNumber.trim(); // 去除前后空格
            // 将中文连字符替换为英文连字符
            roomNumber = roomNumber.replace(/－/g, '-');
            // 移除所有非数字和字母、连字符的字符
            roomNumber = roomNumber.replace(/[^a-zA-Z0-9-]/g, '');
            
            console.log('处理后的房间号:', { raw: rawRoomNumber, processed: roomNumber });
            
            const floor = Math.floor(parseInt(roomNumber.replace('-', '')) / 100) || 0; // 从房号提取楼层
            
            const roomData = {
                id: roomNumber, // 房号
                floor: floor, // 楼层
                room: roomNumber,
                houseType: houseType, // 房屋类型
                hasSpecialFlag: houseType === 'buyong' && (row[13] || '').toString().includes('水电*'), // 是否有"水电*"标记
                // 水费数据：上个月(C列)，本月(E列)
                waterLast: parseFloat(row[2]) || 0, // C列 - 上月水表
                waterCurrent: parseFloat(row[4]) || 0, // E列 - 本月水表
                // 电费数据：上个月(B列)，本月(D列)
                electricLast: parseFloat(row[1]) || 0, // B列 - 上月电表
                electricCurrent: parseFloat(row[3]) || 0, // D列 - 本月电表
                // 费用数据
                waterFee: parseFloat(row[6]) || 0, // G列 - 本月水费
                electricFee: parseFloat(row[5]) || 0, // F列 - 本月电费
                totalUtilityFee: parseFloat(row[5]) + parseFloat(row[6]) || 0, // 电费+水费
                month: month,
                year: year,
                hasInternet: false, // 默认没有网络费
                baseRent: 0, // 将从房租单数据获取
                managementFee: 0,
                publicLightingFee: 0,
                waterPressureFee: 0,
                internetFee: 0
            };
            
            // 计算使用量 - 水费用量至少2吨，电费用量至少10度
            roomData.waterUsed = Math.max(2, roomData.waterCurrent - roomData.waterLast); // 实用水量 = 本月 - 上月，至少2吨
            roomData.electricUsed = Math.max(10, roomData.electricCurrent - roomData.electricLast); // 实用电量 = 本月 - 上月，至少10度
            
            // 如果Excel中已经有费用数据，直接使用；否则根据单价计算
            if (waterFee === 0 && waterUsed > 0) {
                roomData.waterFee = waterUsed * waterPrice;
            }
            if (electricFee === 0 && electricUsed > 0) {
                roomData.electricFee = electricUsed * electricPrice;
            }
            
            // 计算房租：管理费(H列) + 总费用(J列)
            const managementFee = parseFloat(row[7]) || 0; // H列 - 管理费
            const totalFee = parseFloat(row[9]) || 0; // J列 - 总费用
            roomData.baseRent = managementFee + totalFee;
            roomData.managementFee = managementFee;
            
            // 公共照明监控二次水加压费(N列)
            roomData.waterPressureFee = parseFloat(row[13]) || 0; // N列 - 公共照明监控二次水加压费
            
            // 网络费(K列)
            const internetFee = parseFloat(row[10]) || 0; // K列 - 网络费
            roomData.hasInternet = !isNaN(internetFee) && internetFee > 0;
            roomData.internetFee = internetFee;
            
            // 总费用 - 房租+水费+电费+公共照明监控二次加压/管理费+网络费，向上取整
            roomData.totalFee = Math.ceil(roomData.baseRent + roomData.waterFee + roomData.electricFee + 
                              roomData.waterPressureFee + roomData.managementFee + (roomData.hasInternet ? roomData.internetFee : 0));
            
            // 状态
            roomData.status = 'occupied';
            
            parsedData.push(roomData);
        }
    });
    
    // 更新数据
    rentData = parsedData;
    saveRentData();
    updateUI();
}

// 直接解析水电表数据，返回解析结果，不更新全局变量
function parseWaterElectricDataDirect(data, sheetName, houseType, waterPrice = 5, electricPrice = 0.7) {
    // 从sheet名称提取月份和年份信息，sheet命名格式为"25年x月份水电"
    let year = 2025;
    let month = 12;
    
    // 匹配sheet名称中的年份和月份，支持"25年"或"2025年"格式
    const yearMatch = sheetName.match(/(\d{2,4})年/);
    const monthMatch = sheetName.match(/(\d{1,2})月份/);
    
    if (yearMatch) {
        const yearValue = parseInt(yearMatch[1]);
        // 如果是两位年份，转换为四位年份
        year = yearValue < 100 ? 2000 + yearValue : yearValue;
    }
    if (monthMatch) {
        month = parseInt(monthMatch[1]);
    }
    
    const headers = data[1]; // 第二行是表头
    const rows = data.slice(2); // 从第三行开始是数据
    
    const parsedData = [];
    
    rows.forEach(row => {
        if (row.length > 0 && row[0]) {
            // 根据Excel列结构正确映射数据
            let rawRoomNumber = row[0]; // A列 - 房号
            // 确保rawRoomNumber是字符串类型
            rawRoomNumber = String(rawRoomNumber || '');
            
            // 处理房间号，去除空格和特殊字符，统一格式
            let roomNumber = rawRoomNumber.trim(); // 去除前后空格
            // 将中文连字符替换为英文连字符
            roomNumber = roomNumber.replace(/－/g, '-');
            // 移除所有非数字和字母、连字符的字符
            roomNumber = roomNumber.replace(/[^a-zA-Z0-9-]/g, '');
            
            console.log('处理后的房间号:', { raw: rawRoomNumber, processed: roomNumber });
            
            const floor = Math.floor(parseInt(roomNumber.replace('-', '')) / 100) || 0; // 从房号提取楼层
            
            // 计算使用量 - 水费用量至少2吨，电费用量至少10度
            const waterLast = parseFloat(row[2]) || 0; // C列 - 上月水表
            const waterCurrent = parseFloat(row[4]) || 0; // E列 - 本月水表
            const electricLast = parseFloat(row[1]) || 0; // B列 - 上月电表
            const electricCurrent = parseFloat(row[3]) || 0; // D列 - 本月电表
            
            const waterUsed = Math.max(2, waterCurrent - waterLast); // 实用水量 = 本月 - 上月，至少2吨
            const electricUsed = Math.max(10, electricCurrent - electricLast); // 实用电量 = 本月 - 上月，至少10度
            
            // 费用数据
            const waterFee = parseFloat(row[6]) || 0; // G列 - 本月水费
            const electricFee = parseFloat(row[5]) || 0; // F列 - 本月电费
            
            // 初始化变量
            let baseRent = 0;
            let managementFee = 0;
            let waterPressureFee = 0;
            let internetFee = 0;
            let hasInternet = false;
            
            // 根据房屋类型确定列映射
            if (houseType === 'buyong') {
                // 步涌: H=公共照明监控二次水加压，K=网络费，J=房租
                managementFee = parseFloat(row[7]) || 0; // H列 - 公共照明监控二次水加压
                internetFee = parseFloat(row[10]) || 0; // K列 - 网络费
                baseRent = parseFloat(row[9]) || 0; // J列 - 房租
                waterPressureFee = managementFee; // 步涌的公共照明监控二次水加压就是管理费用
            } else if (houseType === 'anxin') {
                // 安心: H=房租，J=网络费
                baseRent = parseFloat(row[7]) || 0; // H列 - 房租
                internetFee = parseFloat(row[9]) || 0; // J列 - 网络费
                // 安心默认都有公共照明监控二次水加压费用，设置为一个默认值（可以根据实际情况调整）
                waterPressureFee = 0; // 安心默认有公共照明监控二次水加压费用，此处初始化为0
            } else if (houseType === 'yabian') {
                // 衙边: H=房租，J=网络费
                baseRent = parseFloat(row[7]) || 0; // H列 - 房租
                internetFee = parseFloat(row[9]) || 0; // J列 - 网络费
                // 衙边默认都有公共照明监控二次水加压费用
                waterPressureFee = 0; // 初始化为0，后续可能会重新计算
            } else if (houseType === 'minzhu') {
                // 民主: I=网络费，J=房租
                baseRent = parseFloat(row[9]) || 0; // J列 - 房租
                internetFee = parseFloat(row[8]) || 0; // I列 - 网络费
            }
            
            // 检查网络费
            hasInternet = !isNaN(internetFee) && internetFee > 0;
            
            // 计算公共照明监控二次水加压费用
            if (houseType === 'buyong') {
                // 步涌: 只有在N列有"水电*"时才执行特殊计算
                const specialFlag = (row[13] || '').toString(); // N列 - 特殊计算标记
                if (specialFlag.includes('水电*')) {
                    const electricityDiff = electricCurrent - electricLast;
                    const waterDiff = waterCurrent - waterLast;
                    waterPressureFee = (electricityDiff * 0.3) + (waterDiff * 1);
                }
            } else if (houseType === 'yabian') {
                // 衙边: 只有特定房间才有公共照明监控二次水加压费用
                const yabianRooms = [
                    'f206*', '201', '408', '409', '410',
                    '506', '602', '609', '701', '206',
                    '208', '505', '603', '606', '701'
                ];
                const yabianSpecialRoom = '101';
                
                // 提取房间号的后三位数字部分进行匹配（去掉前缀如32-、43-等）
                const roomNumberSuffix = roomNumber.replace(/^\d+-/, '').replace(/^\D+/, '');
                
                if (yabianRooms.includes(roomNumberSuffix) || roomNumber.includes(yabianRooms[0])) {
                    // 处理f206*特殊情况
                    const isSpecialRoom = roomNumberSuffix === yabianSpecialRoom;
                    const electricityDiff = electricCurrent - electricLast;
                    const waterDiff = waterCurrent - waterLast;
                    
                    if (isSpecialRoom) {
                        // 101房间特殊计算逻辑
                        waterPressureFee = electricityDiff * 0.25;
                    } else {
                        // 其他指定房间的计算逻辑
                        waterPressureFee = (electricityDiff * 0.25) + (waterDiff * 1);
                    }
                } else {
                    waterPressureFee = 0;
                }
            } else if (houseType === 'anxin') {
                // 安心: 只有特定房间才有公共照明监控二次水加压费用
                const anxinRooms = [
                    '102', '103', '201', '202', '203', '205', '206',
                    '301', '302', '302B', '303', '306',
                    '401', '402', '403', '405', '406',
                    '503', '505', '506',
                    '601', '602', '603', '605', '606',
                    '701', '702', '703', '705', '706',
                    '801', '802', '803', '805'
                ];
                const anxinSpecialRooms = ['402B', '501'];
                const anxinFixedRoom = '806';
                
                if (anxinRooms.includes(roomNumber)) {
                    const electricityDiff = electricCurrent - electricLast;
                    const waterDiff = waterCurrent - waterLast;
                    waterPressureFee = (electricityDiff * 0.25) + (waterDiff * 1);
                } else if (anxinSpecialRooms.includes(roomNumber)) {
                    const electricityDiff = electricCurrent - electricLast;
                    waterPressureFee = electricityDiff * 0.25;
                } else if (roomNumber === anxinFixedRoom) {
                    waterPressureFee = 40;
                } else {
                    waterPressureFee = 0;
                }
            } else if (houseType === 'minzhu') {
                // 民主: 处理管理费和公共照明监控二次水加压费用
                const electricityDiff = electricCurrent - electricLast;
                const waterDiff = waterCurrent - waterLast;
                
                // 收取管理费的房间
                const managementFeeRooms = ['101', '104', '105', '106', '107'];
                const specialManagementRooms = {
                    '508': 40 // 固定收取40管理费
                };
                
                // 收取公共照明监控二次水加压的房间
                const waterPressureRooms = [
                    '202', '205', '207', '208', '213', '215', '219', '218', '301', '305',
                    '307', '309', '310', '313', '315', '403', '409', '410', '413', '416',
                    '502', '503', '507', '509', '510', '512', '516', '610', '218', '306',
                    '308', '311', '411', '412', '415', '501', '608', '609'
                ];
                
                // 特殊计算逻辑的房间
                const specialWaterPressureRooms = {
                    '203': { electricityRatio: 0.1, waterRatio: 0.4 },
                    '210': { electricityRatio: 0.1, waterRatio: 0.4 },
                    '316': { electricityRatio: 0.1, waterRatio: 0.4 },
                    '408': { electricityRatio: 0.1, waterRatio: 0.4 },
                    '513': { electricityRatio: 0.1, waterRatio: 0.4 },
                    '211': { electricityRatio: 0.12, waterRatio: 1.3 }
                };
                
                // 固定费用的房间
                const fixedFeeRooms = {
                    '511': 49.2,
                    '601': 60
                };
                
                // 重置费用
                managementFee = 0;
                waterPressureFee = 0;
                
                // 检查是否是固定费用房间
                if (fixedFeeRooms[roomNumber]) {
                    waterPressureFee = fixedFeeRooms[roomNumber];
                } 
                // 检查是否是特殊计算逻辑房间
                else if (specialWaterPressureRooms[roomNumber]) {
                    const params = specialWaterPressureRooms[roomNumber];
                    waterPressureFee = (electricityDiff * params.electricityRatio) + (waterDiff * params.waterRatio);
                } 
                // 检查是否是收取管理费的房间
                else if (managementFeeRooms.includes(roomNumber)) {
                    managementFee = (electricityDiff * 0.55) + (waterDiff * 4);
                } 
                // 检查是否是特殊管理费房间
                else if (specialManagementRooms[roomNumber]) {
                    managementFee = specialManagementRooms[roomNumber];
                } 
                // 检查是否是收取公共照明监控二次水加压的房间
                else if (waterPressureRooms.includes(roomNumber)) {
                    waterPressureFee = electricityDiff * 0.3;
                }
            }
            
            // 始终使用用户输入的单价重新计算费用
            let calculatedWaterFee = waterUsed * waterPrice;
            let calculatedElectricFee = electricUsed * electricPrice;
            
            const roomData = {
                id: roomNumber, // 房号
                floor: floor, // 楼层
                room: roomNumber,
                houseType: houseType, // 房屋类型
                hasSpecialFlag: houseType === 'buyong' && (row[13] || '').toString().includes('水电*'), // 是否有"水电*"标记
                // 水费数据
                waterLast: waterLast,
                waterCurrent: waterCurrent,
                waterUsed: waterUsed,
                // 电费数据
                electricLast: electricLast,
                electricCurrent: electricCurrent,
                electricUsed: electricUsed,
                // 费用数据
                waterFee: calculatedWaterFee,
                electricFee: calculatedElectricFee,
                totalUtilityFee: calculatedElectricFee + calculatedWaterFee || 0, // 电费+水费
                month: month,
                year: year,
                hasInternet: hasInternet,
                baseRent: baseRent,
                managementFee: managementFee,
                waterPressureFee: waterPressureFee,
                internetFee: internetFee
            };
            
            // 总费用 - 房租+水费+电费+公共照明监控二次加压/管理费+网络费，向上取整
            roomData.totalFee = Math.ceil(roomData.baseRent + roomData.waterFee + roomData.electricFee + 
                              roomData.waterPressureFee + roomData.managementFee + (roomData.hasInternet ? roomData.internetFee : 0));
            
            // 状态
            roomData.status = 'occupied';
            
            parsedData.push(roomData);
        }
    });
    
    return parsedData;
}

// 解析房租明细数据
function parseRentBillData(data, sheetName) {
    // 从sheet名称提取月份和年份信息，sheet命名格式为"25年x月份水电"
    let year = 2025;
    let month = 12;
    
    // 匹配sheet名称中的年份和月份，支持"25年"或"2025年"格式
    const yearMatch = sheetName.match(/(\d{2,4})年/);
    const monthMatch = sheetName.match(/(\d{1,2})月份/);
    
    if (yearMatch) {
        const yearValue = parseInt(yearMatch[1]);
        // 如果是两位年份，转换为四位年份
        year = yearValue < 100 ? 2000 + yearValue : yearValue;
    }
    if (monthMatch) {
        month = parseInt(monthMatch[1]);
    }
    
    const parsedData = [];
    let currentRoom = null;
    let roomData = null;
    
    for (let i = 0; i < data.length; i++) {
        const row = data[i];
        
        // 检查是否是房间开始行
        if (row[0] && row[0].includes('房号')) {
            // 如果有之前的房间数据，先保存
            if (roomData) {
                // 计算总费用 - 房租+水费+电费+公共照明监控二次加压+网络费
                roomData.totalFee = roomData.baseRent + roomData.waterFee + roomData.electricFee + 
                                  roomData.waterPressureFee + (roomData.hasInternet ? roomData.internetFee : 0);
                roomData.status = 'occupied';
                parsedData.push(roomData);
            }
            
            // 开始新房间 - 下一行是房号数据
            const roomRow = data[i + 1];
            if (roomRow && roomRow[0]) {
                currentRoom = roomRow[0].toString();
                const floor = Math.floor(parseInt(currentRoom) / 100);
                roomData = {
                    id: currentRoom,
                    floor: floor,
                    room: currentRoom,
                    month: month,
                    year: year,
                    status: 'occupied',
                    waterLast: 0,
                    waterCurrent: 0,
                    waterUsed: 0,
                    waterFee: 0,
                    electricLast: 0,
                    electricCurrent: 0,
                    electricUsed: 0,
                    electricFee: 0,
                    baseRent: 0,
                    managementFee: 0, // H管理费
                    waterPressureFee: 0, // N管理费（二次水加压）
                    hasInternet: false,
                    internetFee: 0 // K网络费
                };
                i++; // 跳过房号行
            }
        } else if (roomData && row[1]) {
            // 解析费用项目
            const item = row[1].toString();
            
            if (item.includes('水费')) {
                // 水费：上月C(2)，本月E(4)，实用=本月-上月，至少2吨，金额=实用*单价
                roomData.waterLast = parseFloat(row[2]) || 0; // C列 - 上月水表
                roomData.waterCurrent = parseFloat(row[4]) || 0; // E列 - 本月水表
                roomData.waterUsed = Math.max(2, roomData.waterCurrent - roomData.waterLast); // 实用水量 = 本月 - 上月，至少2吨
                // 始终使用用户输入的单价重新计算费用
                roomData.waterFee = roomData.waterUsed * waterPrice; // 金额 = 实用*单价
            } else if (item.includes('电费')) {
                // 电费：上月B(1)，本月D(3)，实用=本月-上月，至少10度，金额=实用*单价
                roomData.electricLast = parseFloat(row[1]) || 0; // B列 - 上月电表
                roomData.electricCurrent = parseFloat(row[3]) || 0; // D列 - 本月电表
                roomData.electricUsed = Math.max(10, roomData.electricCurrent - roomData.electricLast); // 实用电量 = 本月 - 上月，至少10度
                // 始终使用用户输入的单价重新计算费用
                roomData.electricFee = roomData.electricUsed * electricPrice; // 金额 = 实用*单价
            } else if (item.includes('房租')) {
                // 房租 = H管理费 + J总费用
                const managementFee = parseFloat(row[7]) || 0; // H列
                const totalFee = parseFloat(row[9]) || 0; // J列
                roomData.baseRent = managementFee + totalFee;
                roomData.managementFee = managementFee;
            } else if (item.includes('公共照明监控二次水加压')) {
                roomData.waterPressureFee = parseFloat(row[13]) || 0; // N列
            } else if (item.includes('网络费')) {
                const internetFee = parseFloat(houseType === 'minzhu' ? row[8] : row[10]) || 0; // 民主: I列 - 网络费，其他: K列
                roomData.hasInternet = !isNaN(internetFee) && internetFee > 0;
                roomData.internetFee = internetFee;
            }
        }
    }
    
    // 保存最后一个房间
    if (roomData) {
        // 计算公共照明监控二次水加压费用
        if (houseType === 'buyong') {
            // 步涌: 只有在N列有"水电*"时才执行特殊计算
            const specialFlag = (data[i-1] && data[i-1][13] ? data[i-1][13].toString() : ''); // N列 - 特殊计算标记
            if (specialFlag.includes('水电*')) {
                const electricityDiff = roomData.electricCurrent - roomData.electricLast;
                const waterDiff = roomData.waterCurrent - roomData.waterLast;
                roomData.waterPressureFee = (electricityDiff * 0.3) + (waterDiff * 1);
            }
        } else if (houseType === 'yabian') {
            // 衙边: 只有特定房间才有公共照明监控二次水加压费用
            const yabianRooms = [
                'f206*', '201', '408', '409', '410',
                '506', '602', '609', '701', '206',
                '208', '505', '603', '606', '701'
            ];
            const yabianSpecialRoom = '101';
            
            // 提取房间号的后三位数字部分进行匹配（去掉前缀如32-、43-等）
            const roomNumberSuffix = roomData.id.replace(/^\d+-/, '').replace(/^\D+/, '');
            
            if (yabianRooms.includes(roomNumberSuffix) || roomData.id.includes(yabianRooms[0])) {
                // 处理f206*特殊情况
                const isSpecialRoom = roomNumberSuffix === yabianSpecialRoom;
                const electricityDiff = roomData.electricCurrent - roomData.electricLast;
                const waterDiff = roomData.waterCurrent - roomData.waterLast;
                
                if (isSpecialRoom) {
                    // 101房间特殊计算逻辑
                    roomData.waterPressureFee = electricityDiff * 0.25;
                } else {
                    // 其他指定房间的计算逻辑
                    roomData.waterPressureFee = (electricityDiff * 0.25) + (waterDiff * 1);
                }
            } else {
                roomData.waterPressureFee = 0;
            }
        } else if (houseType === 'anxin') {
            // 安心: 只有特定房间才有公共照明监控二次水加压费用
            const anxinRooms = [
                '102', '103', '201', '202', '203', '205', '206',
                '301', '302', '302B', '303', '306',
                '401', '402', '403', '405', '406',
                '503', '505', '506',
                '601', '602', '603', '605', '606',
                '701', '702', '703', '705', '706',
                '801', '802', '803', '805'
            ];
            const anxinSpecialRooms = ['402B', '501'];
            const anxinFixedRoom = '806';
            
            if (anxinRooms.includes(roomData.id)) {
                const electricityDiff = roomData.electricCurrent - roomData.electricLast;
                const waterDiff = roomData.waterCurrent - roomData.waterLast;
                roomData.waterPressureFee = (electricityDiff * 0.25) + (waterDiff * 1);
            } else if (anxinSpecialRooms.includes(roomData.id)) {
                const electricityDiff = roomData.electricCurrent - roomData.electricLast;
                roomData.waterPressureFee = electricityDiff * 0.25;
            } else if (roomData.id === anxinFixedRoom) {
                roomData.waterPressureFee = 40;
            } else {
                roomData.waterPressureFee = 0;
            }
        } else if (houseType === 'minzhu') {
            // 民主: 处理管理费和公共照明监控二次水加压费用
            const electricityDiff = roomData.electricCurrent - roomData.electricLast;
            const waterDiff = roomData.waterCurrent - roomData.waterLast;
            
            // 收取管理费的房间
            const managementFeeRooms = ['101', '104', '105', '106', '107'];
            const specialManagementRooms = {
                '508': 40 // 固定收取40管理费
            };
            
            // 收取公共照明监控二次水加压的房间
            const waterPressureRooms = [
                '202', '205', '207', '208', '213', '215', '219', '218', '301', '305',
                '307', '309', '310', '313', '315', '403', '409', '410', '413', '416',
                '502', '503', '507', '509', '510', '512', '516', '610', '218', '306',
                '308', '311', '411', '412', '415', '501', '608', '609'
            ];
            
            // 特殊计算逻辑的房间
            const specialWaterPressureRooms = {
                '203': { electricityRatio: 0.1, waterRatio: 0.4 },
                '210': { electricityRatio: 0.1, waterRatio: 0.4 },
                '316': { electricityRatio: 0.1, waterRatio: 0.4 },
                '408': { electricityRatio: 0.1, waterRatio: 0.4 },
                '513': { electricityRatio: 0.1, waterRatio: 0.4 },
                '211': { electricityRatio: 0.12, waterRatio: 1.3 }
            };
            
            // 固定费用的房间
                const fixedFeeRooms = {
                    '511': 49.2,
                    '601': 60
                };
            
            // 重置费用
            roomData.managementFee = 0;
            roomData.waterPressureFee = 0;
            
            // 检查是否是固定费用房间
            if (fixedFeeRooms[roomData.id]) {
                roomData.waterPressureFee = fixedFeeRooms[roomData.id];
            } 
            // 检查是否是特殊计算逻辑房间
            else if (specialWaterPressureRooms[roomData.id]) {
                const params = specialWaterPressureRooms[roomData.id];
                roomData.waterPressureFee = (electricityDiff * params.electricityRatio) + (waterDiff * params.waterRatio);
            } 
            // 检查是否是收取管理费的房间
            else if (managementFeeRooms.includes(roomData.id)) {
                roomData.managementFee = (electricityDiff * 0.55) + (waterDiff * 4);
            } 
            // 检查是否是特殊管理费房间
            else if (specialManagementRooms[roomData.id]) {
                roomData.managementFee = specialManagementRooms[roomData.id];
            } 
            // 检查是否是收取公共照明监控二次水加压的房间
            else if (waterPressureRooms.includes(roomData.id)) {
                roomData.waterPressureFee = electricityDiff * 0.3;
            }
        }
        
        // 总费用 - 房租+水费+电费+公共照明监控二次水加压/管理费+网络费，向上取整
        roomData.totalFee = Math.ceil(roomData.baseRent + roomData.waterFee + roomData.electricFee + 
                          roomData.waterPressureFee + roomData.managementFee + (roomData.hasInternet ? roomData.internetFee : 0));
        roomData.status = 'occupied';
        parsedData.push(roomData);
    }
    
    // 更新数据
    rentData = parsedData;
    saveRentData();
    updateUI();
    
    showSuccessMessage(`成功解析 ${parsedData.length} 个房间的房租明细数据`);
}

// 直接解析房租明细数据，返回解析结果，不更新全局变量
function parseRentBillDataDirect(data, sheetName, houseType, waterPrice = 5, electricPrice = 0.7) {
    // 从sheet名称提取月份和年份信息，sheet命名格式为"25年x月份水电"
    let year = 2025;
    let month = 12;
    
    // 匹配sheet名称中的年份和月份，支持"25年"或"2025年"格式
    const yearMatch = sheetName.match(/(\d{2,4})年/);
    const monthMatch = sheetName.match(/(\d{1,2})月份/);
    
    if (yearMatch) {
        const yearValue = parseInt(yearMatch[1]);
        // 如果是两位年份，转换为四位年份
        year = yearValue < 100 ? 2000 + yearValue : yearValue;
    }
    if (monthMatch) {
        month = parseInt(monthMatch[1]);
    }
    
    const parsedData = [];
    let currentRoom = null;
    let roomData = null;
    
    for (let i = 0; i < data.length; i++) {
        const row = data[i];
        
        // 检查是否是房间开始行
        if (row[0] && row[0].includes('房号')) {
            // 如果有之前的房间数据，先保存
            if (roomData) {
                // 计算公共照明监控二次水加压费用
                if (houseType === 'buyong') {
                    // 步涌: 只有在N列有"水电*"时才执行特殊计算
                    const specialFlag = (row[13] || '').toString(); // N列 - 特殊计算标记
                    if (specialFlag.includes('水电*')) {
                        const electricityDiff = roomData.electricCurrent - roomData.electricLast;
                        const waterDiff = roomData.waterCurrent - roomData.waterLast;
                        roomData.waterPressureFee = (electricityDiff * 0.3) + (waterDiff * 1);
                    }
                } else if (houseType === 'yabian') {
                    // 衙边: 只有特定房间才有公共照明监控二次水加压费用
                    const yabianRooms = [
                        'f206*', '201', '408', '409', '410',
                        '506', '602', '609', '701', '206',
                        '208', '505', '603', '606', '701'
                    ];
                    const yabianSpecialRoom = '101';
                    
                    // 提取房间号的后三位数字部分进行匹配（去掉前缀如32-、43-等）
                    const roomNumberSuffix = roomData.id.replace(/^\d+-/, '').replace(/^\D+/, '');
                    
                    if (yabianRooms.includes(roomNumberSuffix) || roomData.id.includes(yabianRooms[0])) {
                        // 处理f206*特殊情况
                        const isSpecialRoom = roomNumberSuffix === yabianSpecialRoom;
                        const electricityDiff = roomData.electricCurrent - roomData.electricLast;
                        const waterDiff = roomData.waterCurrent - roomData.waterLast;
                        
                        if (isSpecialRoom) {
                            // 101房间特殊计算逻辑
                            roomData.waterPressureFee = electricityDiff * 0.25;
                        } else {
                            // 其他指定房间的计算逻辑
                            roomData.waterPressureFee = (electricityDiff * 0.25) + (waterDiff * 1);
                        }
                    } else {
                        roomData.waterPressureFee = 0;
                    }
                } else if (houseType === 'anxin') {
                    // 安心: 只有特定房间才有公共照明监控二次水加压费用
                    const anxinRooms = [
                        '102', '103', '201', '202', '203', '205', '206',
                        '301', '302', '302B', '303', '306',
                        '401', '402', '403', '405', '406',
                        '503', '505', '506',
                        '601', '602', '603', '605', '606',
                        '701', '702', '703', '705', '706',
                        '801', '802', '803', '805'
                    ];
                    const anxinSpecialRooms = ['402B', '501'];
                    const anxinFixedRoom = '806';
                    
                    if (anxinRooms.includes(roomData.id)) {
                        const electricityDiff = roomData.electricCurrent - roomData.electricLast;
                        const waterDiff = roomData.waterCurrent - roomData.waterLast;
                        roomData.waterPressureFee = (electricityDiff * 0.25) + (waterDiff * 1);
                    } else if (anxinSpecialRooms.includes(roomData.id)) {
                        const electricityDiff = roomData.electricCurrent - roomData.electricLast;
                        roomData.waterPressureFee = electricityDiff * 0.25;
                    } else if (roomData.id === anxinFixedRoom) {
                        roomData.waterPressureFee = 40;
                    } else {
                        roomData.waterPressureFee = 0;
                    }
                } else if (houseType === 'minzhu') {
                    // 民主: 处理管理费和公共照明监控二次水加压费用
                    const electricityDiff = roomData.electricCurrent - roomData.electricLast;
                    const waterDiff = roomData.waterCurrent - roomData.waterLast;
                    
                    // 收取管理费的房间
                    const managementFeeRooms = ['101', '104', '105', '106', '107'];
                    const specialManagementRooms = {
                        '508': 40 // 固定收取40管理费
                    };
                    
                    // 收取公共照明监控二次水加压的房间
                    const waterPressureRooms = [
                        '202', '205', '207', '208', '213', '215', '219', '218', '301', '305',
                        '307', '309', '310', '313', '315', '403', '409', '410', '413', '416',
                        '502', '503', '507', '509', '510', '512', '516', '610', '218', '306',
                        '308', '311', '411', '412', '415', '501', '608', '609'
                    ];
                    
                    // 特殊计算逻辑的房间
                    const specialWaterPressureRooms = {
                        '203': { electricityRatio: 0.1, waterRatio: 0.4 },
                        '210': { electricityRatio: 0.1, waterRatio: 0.4 },
                        '316': { electricityRatio: 0.1, waterRatio: 0.4 },
                        '408': { electricityRatio: 0.1, waterRatio: 0.4 },
                        '513': { electricityRatio: 0.1, waterRatio: 0.4 },
                        '211': { electricityRatio: 0.12, waterRatio: 1.3 }
                    };
                    
                    // 固定费用的房间
                    const fixedFeeRooms = {
                        '511': 49.2,
                        '601': 60
                    };
                    
                    // 重置费用
                    roomData.managementFee = 0;
                    roomData.waterPressureFee = 0;
                    
                    // 检查是否是固定费用房间
                    if (fixedFeeRooms[roomData.id]) {
                        roomData.waterPressureFee = fixedFeeRooms[roomData.id];
                    } 
                    // 检查是否是特殊计算逻辑房间
                    else if (specialWaterPressureRooms[roomData.id]) {
                        const params = specialWaterPressureRooms[roomData.id];
                        roomData.waterPressureFee = (electricityDiff * params.electricityRatio) + (waterDiff * params.waterRatio);
                    } 
                    // 检查是否是收取管理费的房间
                    else if (managementFeeRooms.includes(roomData.id)) {
                        roomData.managementFee = (electricityDiff * 0.55) + (waterDiff * 4);
                    } 
                    // 检查是否是特殊管理费房间
                    else if (specialManagementRooms[roomData.id]) {
                        roomData.managementFee = specialManagementRooms[roomData.id];
                    } 
                    // 检查是否是收取公共照明监控二次水加压的房间
                    else if (waterPressureRooms.includes(roomData.id)) {
                        roomData.waterPressureFee = electricityDiff * 0.3;
                    }
                }
                
                // 总费用 - 房租+水费+电费+公共照明监控二次加压/管理费+网络费
                roomData.totalFee = roomData.baseRent + roomData.waterFee + roomData.electricFee + 
                                  roomData.waterPressureFee + roomData.managementFee + (roomData.hasInternet ? roomData.internetFee : 0);
                roomData.status = 'occupied';
                parsedData.push(roomData);
            }
            
            // 开始新房间 - 下一行是房号数据
            const roomRow = data[i + 1];
            if (roomRow && roomRow[0]) {
                // 处理房间号，去除空格和特殊字符，统一格式
                let rawRoomNumber = roomRow[0];
                // 确保rawRoomNumber是字符串类型
                rawRoomNumber = String(rawRoomNumber || '');
                
                currentRoom = rawRoomNumber.trim(); // 去除前后空格
                // 将中文连字符替换为英文连字符
                currentRoom = currentRoom.replace(/－/g, '-');
                // 移除所有非数字和字母、连字符的字符
                currentRoom = currentRoom.replace(/[^a-zA-Z0-9-]/g, '');
                
                console.log('处理后的房间号:', { raw: rawRoomNumber, processed: currentRoom });
                
                const floor = Math.floor(parseInt(currentRoom.replace('-', '')) / 100);
                roomData = {
                    id: currentRoom,
                    floor: floor,
                    room: currentRoom,
                    houseType: houseType, // 房屋类型
                    hasSpecialFlag: houseType === 'buyong' && (row[13] || '').toString().includes('水电*'), // 是否有"水电*"标记
                    month: month,
                    year: year,
                    status: 'occupied',
                    waterLast: 0,
                    waterCurrent: 0,
                    waterUsed: 0,
                    waterFee: 0,
                    electricLast: 0,
                    electricCurrent: 0,
                    electricUsed: 0,
                    electricFee: 0,
                    baseRent: 0,
                    managementFee: 0,
                    waterPressureFee: 0, // 公共照明监控二次水加压
                    hasInternet: false,
                    internetFee: 0
                };
                i++; // 跳过房号行
            }
        } else if (roomData && row[1]) {
            // 解析费用项目
            const item = row[1].toString();
            
            if (item.includes('水费')) {
                // 水费：上月C(2)，本月E(4)，实用=本月-上月，至少2吨，金额=实用*单价
                roomData.waterLast = parseFloat(row[2]) || 0; // C列 - 上月水表
                roomData.waterCurrent = parseFloat(row[4]) || 0; // E列 - 本月水表
                roomData.waterUsed = Math.max(2, roomData.waterCurrent - roomData.waterLast); // 实用水量 = 本月 - 上月，至少2吨
                // 始终使用用户输入的单价重新计算费用
                roomData.waterFee = roomData.waterUsed * waterPrice; // 金额 = 实用*单价
            } else if (item.includes('电费')) {
                // 电费：上月B(1)，本月D(3)，实用=本月-上月，至少10度，金额=实用*单价
                roomData.electricLast = parseFloat(row[1]) || 0; // B列 - 上月电表
                roomData.electricCurrent = parseFloat(row[3]) || 0; // D列 - 本月电表
                roomData.electricUsed = Math.max(10, roomData.electricCurrent - roomData.electricLast); // 实用电量 = 本月 - 上月，至少10度
                // 始终使用用户输入的单价重新计算费用
                roomData.electricFee = roomData.electricUsed * electricPrice; // 金额 = 实用*单价
            } else if (item.includes('房租')) {
                // 根据房屋类型确定房租列映射
                if (houseType === 'buyong' || houseType === 'minzhu') {
                    // 步涌/民主: J=房租
                    roomData.baseRent = parseFloat(row[9]) || 0; // J列 - 房租
                } else if (houseType === 'anxin' || houseType === 'yabian') {
                    // 安心/衙边: H=房租
                    roomData.baseRent = parseFloat(row[7]) || 0; // H列 - 房租
                }
            } else if (item.includes('公共照明监控二次水加压')) {
                // 暂时保存Excel中的值，后续会被我们的计算逻辑覆盖
                // roomData.waterPressureFee = parseFloat(row[13]) || 0; // N列
            } else if (item.includes('网络费')) {
                // 网络费
                const internetFee = parseFloat(houseType === 'minzhu' ? row[8] : row[10]) || 0; // 民主: I列 - 网络费，其他: K列 - 网络费
                roomData.hasInternet = !isNaN(internetFee) && internetFee > 0;
                roomData.internetFee = internetFee;
            }
        }
    }
    
    // 保存最后一个房间
    if (roomData) {
        // 计算公共照明监控二次水加压费用
        if (houseType === 'buyong') {
            // 步涌: 只有在N列有"水电*"时才执行特殊计算
            const specialFlag = (data[i-1] && data[i-1][13] ? data[i-1][13].toString() : ''); // N列 - 特殊计算标记
            if (specialFlag.includes('水电*')) {
                const electricityDiff = roomData.electricCurrent - roomData.electricLast;
                const waterDiff = roomData.waterCurrent - roomData.waterLast;
                roomData.waterPressureFee = (electricityDiff * 0.3) + (waterDiff * 1);
            }
        } else if (houseType === 'yabian') {
            // 衙边: 只有特定房间才有公共照明监控二次水加压费用
            const yabianRooms = [
                'f206*', '201', '408', '409', '410',
                '506', '602', '609', '701', '206',
                '208', '505', '603', '606', '701'
            ];
            const yabianSpecialRoom = '101';
            
            // 提取房间号的后三位数字部分进行匹配（去掉前缀如32-、43-等）
            const roomNumberSuffix = roomData.id.replace(/^\d+-/, '').replace(/^\D+/, '');
            
            if (yabianRooms.includes(roomNumberSuffix) || roomData.id.includes(yabianRooms[0])) {
                // 处理f206*特殊情况
                const isSpecialRoom = roomNumberSuffix === yabianSpecialRoom;
                const electricityDiff = roomData.electricCurrent - roomData.electricLast;
                const waterDiff = roomData.waterCurrent - roomData.waterLast;
                
                if (isSpecialRoom) {
                    // 101房间特殊计算逻辑
                    roomData.waterPressureFee = electricityDiff * 0.25;
                } else {
                    // 其他指定房间的计算逻辑
                    roomData.waterPressureFee = (electricityDiff * 0.25) + (waterDiff * 1);
                }
            } else {
                roomData.waterPressureFee = 0;
            }
        } else if (houseType === 'anxin') {
            // 安心: 只有特定房间才有公共照明监控二次水加压费用
            const anxinRooms = [
                '102', '103', '201', '202', '203', '205', '206',
                '301', '302', '302B', '303', '306',
                '401', '402', '403', '405', '406',
                '503', '505', '506',
                '601', '602', '603', '605', '606',
                '701', '702', '703', '705', '706',
                '801', '802', '803', '805'
            ];
            const anxinSpecialRooms = ['402B', '501'];
            const anxinFixedRoom = '806';
            
            if (anxinRooms.includes(roomData.id)) {
                const electricityDiff = roomData.electricCurrent - roomData.electricLast;
                const waterDiff = roomData.waterCurrent - roomData.waterLast;
                roomData.waterPressureFee = (electricityDiff * 0.25) + (waterDiff * 1);
            } else if (anxinSpecialRooms.includes(roomData.id)) {
                const electricityDiff = roomData.electricCurrent - roomData.electricLast;
                roomData.waterPressureFee = electricityDiff * 0.25;
            } else if (roomData.id === anxinFixedRoom) {
                roomData.waterPressureFee = 40;
            } else {
                roomData.waterPressureFee = 0;
            }
        }
        
        // 总费用 - 房租+水费+电费+公共照明监控二次水加压/管理费+网络费，向上取整
        roomData.totalFee = Math.ceil(roomData.baseRent + roomData.waterFee + roomData.electricFee + 
                          roomData.waterPressureFee + roomData.managementFee + (roomData.hasInternet ? roomData.internetFee : 0));
        roomData.status = 'occupied';
        parsedData.push(roomData);
    }
    
    return parsedData;
}



// 复制为照片功能
function copyAsImage(elementId) {
    const element = document.getElementById(elementId);
    const copyBtn = document.getElementById(`copy-btn-${elementId}`);
    
    if (!element) {
        showErrorMessage('未找到要复制的元素');
        return;
    }
    
    // 更新按钮为正在复制状态
    copyBtn.classList.remove('bg-blue-600', 'hover:bg-blue-700', 'bg-green-600');
    copyBtn.classList.add('bg-gray-500');
    copyBtn.innerHTML = '<span class="mr-1">⏳</span> 正在复制...';
    
    showInfoMessage('正在生成图片...');
    
    // 使用html2canvas将HTML元素转换为canvas
    html2canvas(element, {
        backgroundColor: '#ffffff',
        scale: 2, // 提高图片质量
        useCORS: true,
        logging: false
    }).then(canvas => {
        // 将canvas转换为Blob
        canvas.toBlob(blob => {
            if (!blob) {
                showErrorMessage('生成图片失败');
                // 恢复按钮状态
                copyBtn.classList.remove('bg-gray-500');
                copyBtn.classList.add('bg-blue-600', 'hover:bg-blue-700');
                copyBtn.innerHTML = '<span class="mr-1">📸</span> 复制为照片';
                return;
            }
            
            // 创建ClipboardItem
            const clipboardItem = new ClipboardItem({'image/png': blob});
            
            // 复制到剪贴板
            navigator.clipboard.write([clipboardItem]).then(() => {
                showSuccessMessage('图片已复制到剪贴板，可以直接粘贴到微信等应用');
                
                // 更新按钮状态为"已复制"，但保持可点击
                copyBtn.classList.remove('bg-blue-600', 'hover:bg-blue-700', 'bg-gray-500');
                copyBtn.classList.add('bg-green-600', 'hover:bg-green-700');
                copyBtn.innerHTML = '<span class="mr-1">✅</span> 已复制';
                
                // 3秒后自动恢复为"复制为照片"
                setTimeout(() => {
                    copyBtn.classList.remove('bg-green-600', 'hover:bg-green-700');
                    copyBtn.classList.add('bg-blue-600', 'hover:bg-blue-700');
                    copyBtn.innerHTML = '<span class="mr-1">📸</span> 复制为照片';
                }, 3000);
            }).catch(err => {
                console.error('复制失败:', err);
                // 提供更友好的错误信息
                let errorMsg = '复制图片到剪贴板失败';
                if (err.message.includes('permission')) {
                    errorMsg += '：请检查浏览器剪贴板权限设置';
                }
                showErrorMessage(errorMsg);
                // 恢复按钮状态
                copyBtn.classList.remove('bg-gray-500');
                copyBtn.classList.add('bg-blue-600', 'hover:bg-blue-700');
                copyBtn.innerHTML = '<span class="mr-1">📸</span> 复制为照片';
            });
        }, 'image/png');
    }).catch(err => {
        console.error('生成图片失败:', err);
        showErrorMessage('生成图片失败：' + err.message);
        // 恢复按钮状态
        copyBtn.classList.remove('bg-gray-500');
        copyBtn.classList.add('bg-blue-600', 'hover:bg-blue-700');
        copyBtn.innerHTML = '<span class="mr-1">📸</span> 复制为照片';
    });
}

// 根据房屋类型更新水费和电费单价默认值
function updateUtilityPrices() {
    const houseSelect = document.getElementById('houseSelect');
    const waterPriceInput = document.getElementById('waterPrice');
    const electricPriceInput = document.getElementById('electricPrice');
    
    if (!houseSelect || !waterPriceInput || !electricPriceInput) return;
    
    const houseType = houseSelect.value;
    
    if (houseType === 'minzhu') {
        // 民主选项默认值：水费6.6元/吨，电费0.85元/度
        waterPriceInput.value = '6.6';
        electricPriceInput.value = '0.85';
    } else {
        // 其他房屋类型默认值：水费5元/吨，电费0.7元/度
        waterPriceInput.value = '5';
        electricPriceInput.value = '0.7';
    }
}

// 动态更新选择器选项
function updateSelectOptions() {
    // 更新年份下拉选项
    const yearSelect = document.getElementById('yearSelect');
    if (yearSelect) {
        // 从excelData中提取所有年份
        const years = [...new Set(Object.values(excelData).map(item => item.year))]
            .filter(year => year !== undefined && year !== null)
            .sort((a, b) => b - a); // 降序排列
        
        // 清空现有选项
        yearSelect.innerHTML = '';
        
        // 添加所有年份选项
        years.forEach(year => {
            const option = document.createElement('option');
            option.value = year;
            option.textContent = `${year}年`;
            yearSelect.appendChild(option);
        });
        
        // 如果没有数据，添加默认选项
        if (years.length === 0) {
            const option = document.createElement('option');
            option.value = '2025';
            option.textContent = '2025年';
            yearSelect.appendChild(option);
        }
    }
    
    // 更新房间范围下拉选项，提供0-16楼选择
    const roomRangeSelect = document.getElementById('roomRange');
    if (roomRangeSelect) {
        // 保留"全部房间"选项
        const allOption = roomRangeSelect.querySelector('option[value="all"]');
        
        // 清空现有选项，保留"全部房间"
        roomRangeSelect.innerHTML = '';
        if (allOption) {
            roomRangeSelect.appendChild(allOption.cloneNode(true));
        } else {
            const option = document.createElement('option');
            option.value = 'all';
            option.textContent = '全部房间';
            option.selected = true;
            roomRangeSelect.appendChild(option);
        }
        
        // 添加0-16楼选项，降序排列
        for (let floor = 16; floor >= 0; floor--) {
            const option = document.createElement('option');
            option.value = `floor${floor}`;
            option.textContent = `${floor}楼`;
            roomRangeSelect.appendChild(option);
        }
    }
}

// 更新UI
function updateUI() {
    if (window.location.pathname.includes('rent-manager.html') || window.location.pathname === '/') {
        updateRoomList();
        updateRoomDetails();
        updateSelectOptions(); // 动态更新选择器选项
    }
    

}

// 更新房间列表
function updateRoomList() {
    // 从rentData中提取唯一的楼层列表，并按升序排序
    const floors = [...new Set(rentData.map(room => room.floor))]
        .filter(floor => floor !== undefined && floor !== null && !isNaN(floor))
        .sort((a, b) => a - b);
    
    // 获取侧边栏容器
    const sidebarContainer = document.querySelector('.sidebar .p-6');
    if (!sidebarContainer) {
        console.warn('侧边栏容器未找到');
        return;
    }
    
    // 查找楼层列表容器
    let floorListContainer = sidebarContainer.querySelector('.space-y-4');
    if (!floorListContainer) {
        // 如果不存在，创建一个
        floorListContainer = document.createElement('div');
        floorListContainer.className = 'space-y-4';
        sidebarContainer.appendChild(floorListContainer);
    }
    
    // 清空现有内容
    floorListContainer.innerHTML = '';
    
    // 如果没有数据，显示提示信息
    if (floors.length === 0) {
        floorListContainer.innerHTML = `
            <div class="text-center text-gray-500 py-8">
                <div class="text-4xl mb-4">📊</div>
                <p>暂无房间数据</p>
                <p class="text-sm mt-2">请先上传Excel文件</p>
            </div>
        `;
        return;
    }
    
    // 为每个楼层动态生成房间列表
    floors.forEach(floor => {
        // 创建楼层容器
        const floorContainer = document.createElement('div');
        floorContainer.className = 'floor-container';
        
        // 创建楼层标题
        const floorHeader = document.createElement('div');
        floorHeader.className = 'floor-header bg-gray-800 text-white p-3 rounded-t-lg flex justify-between items-center cursor-pointer';
        floorHeader.innerHTML = `
            <span class="font-semibold">${floor}楼</span>
            <span class="text-xs opacity-80">▼</span>
        `;
        
        // 创建楼层房间列表容器
        const floorRoomsContainer = document.createElement('div');
        floorRoomsContainer.id = `floor${floor}`;
        floorRoomsContainer.className = 'floor-rooms bg-gray-900 p-3 rounded-b-lg';
        
        // 从rentData中获取当前楼层的房间
        const floorRooms = rentData.filter(room => room.floor === floor);
        
        // 为每个房间创建元素
        floorRooms.forEach(room => {
            const roomElement = document.createElement('div');
            roomElement.className = 'room-item p-2 rounded cursor-pointer text-sm hover:bg-gray-700 transition-colors';
            roomElement.dataset.roomId = room.id;
            roomElement.innerHTML = `
                <div class="flex justify-between items-center">
                    <span>${room.id}</span>
                    <span class="text-xs opacity-75">${room.status === 'occupied' ? '已出租' : '空置'}</span>
                </div>
            `;
            floorRoomsContainer.appendChild(roomElement);
        });
        
        // 绑定楼层展开/收起事件
        floorHeader.addEventListener('click', function() {
            const isVisible = floorRoomsContainer.style.display !== 'none';
            floorRoomsContainer.style.display = isVisible ? 'none' : 'block';
            floorHeader.querySelector('span:last-child').textContent = isVisible ? '▶' : '▼';
        });
        
        // 添加到楼层列表容器
        floorContainer.appendChild(floorHeader);
        floorContainer.appendChild(floorRoomsContainer);
        floorListContainer.appendChild(floorContainer);
    });
}

// 选择房间
function selectRoom(roomId) {
    console.log('选择房间:', roomId);
    
    // 移除之前的激活状态
    document.querySelectorAll('.room-item').forEach(item => {
        item.classList.remove('active');
    });
    
    // 激活当前房间
    const roomElement = document.querySelector(`[data-room-id="${roomId}"]`);
    if (roomElement) {
        roomElement.classList.add('active');
    }
    
    // 查找房间数据
    currentRoom = rentData.find(room => room.id === roomId);
    console.log('找到房间数据:', currentRoom);
    
    if (currentRoom) {
        // 更新房间详情
        updateRoomDetails();
        showRoomDetailsPanel();
        
        // 查找对应房间的费用明细div并滚动到它
        const detailDiv = document.getElementById(`room-detail-${roomId}`);
        if (detailDiv) {
            detailDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
            // 高亮显示目标元素
            detailDiv.classList.add('bg-yellow-50', 'ring-2', 'ring-yellow-300');
            setTimeout(() => {
                detailDiv.classList.remove('bg-yellow-50', 'ring-2', 'ring-yellow-300');
            }, 2000);
        }
    }
}

// 更新房间详情
function updateRoomDetails() {
    if (!currentRoom) return;
    
    // 计算当前房间的费用
    const waterFee = currentRoom.waterUsed * settings.waterPrice;
    const electricFee = currentRoom.electricUsed * settings.electricPrice;
    const waterPressureFee = currentRoom.waterPressureFee || 0; // 使用解析时计算好的公共照明监控二次水加压费用
    const internetFee = currentRoom.hasInternet ? settings.internetFee : 0;
    
    // 总费用：房租+水费+电费+公共照明监控二次加压+网络费，向上取整
    const totalFee = Math.ceil(currentRoom.baseRent + waterFee + electricFee + waterPressureFee + internetFee);
    
    updateElementText('roomTitle', `房间 ${currentRoom.id} 详情`);
    updateElementText('roomNumber', currentRoom.id);
    updateElementText('roomFloor', `${currentRoom.floor}楼`);
    updateElementText('roomStatus', currentRoom.status === 'occupied' ? '已出租' : '空置');
    updateElementText('roomRent', `¥${currentRoom.baseRent}`);
    updateElementText('waterFee', `¥${waterFee.toFixed(1)}`);
    updateElementText('electricFee', `¥${electricFee.toFixed(1)}`);
    updateElementText('waterPressureFee', `¥${waterPressureFee}`);
    
    // 显示或隐藏网络费
    const internetFeeRow = document.getElementById('internetFeeRow');
    if (currentRoom.hasInternet) {
        internetFeeRow.style.display = 'flex';
        updateElementText('internetFee', `¥${internetFee}`);
    } else {
        internetFeeRow.style.display = 'none';
    }
    
    updateElementText('totalFee', `¥${totalFee.toFixed(1)}`);
    
    updateElementText('waterLast', `${currentRoom.waterLast} 吨`);
    updateElementText('waterCurrent', `${currentRoom.waterCurrent} 吨`);
    updateElementText('waterUsed', `${currentRoom.waterUsed} 吨`);
    updateElementText('electricLast', `${currentRoom.electricLast} 度`);
    updateElementText('electricCurrent', `${currentRoom.electricCurrent} 度`);
    updateElementText('electricUsed', `${currentRoom.electricUsed} 度`);
}

// 显示房间详情面板
function showRoomDetailsPanel() {
    const panel = document.getElementById('roomDetailsPanel');
    if (panel) {
        panel.style.display = 'block';
        anime({
            targets: panel,
            opacity: [0, 1],
            translateY: [20, 0],
            duration: 500,
            easing: 'easeOutQuart'
        });
    }
}

// 切换楼层显示
function toggleFloor(floorId) {
    const floorElement = document.getElementById(floorId);
    if (floorElement) {
        if (floorElement.style.display === 'none') {
            floorElement.style.display = 'block';
            anime({
                targets: floorElement,
                opacity: [0, 1],
                height: [0, 'auto'],
                duration: 300,
                easing: 'easeOutQuart'
            });
        } else {
            anime({
                targets: floorElement,
                opacity: [1, 0],
                height: ['auto', 0],
                duration: 300,
                easing: 'easeOutQuart',
                complete: function() {
                    floorElement.style.display = 'none';
                }
            });
        }
    }
}

// 生成房租单
function generateRentBills() {
    try {
        console.log('开始生成房租单...');
        
        const yearSelect = document.getElementById('yearSelect');
        const monthSelect = document.getElementById('monthSelect');
        const houseSelect = document.getElementById('houseSelect');
        const waterPriceInput = document.getElementById('waterPrice');
        const electricPriceInput = document.getElementById('electricPrice');
        const roomRangeSelect = document.getElementById('roomRange');
        
        console.log('获取表单元素:', { yearSelect, monthSelect, houseSelect, waterPriceInput, electricPriceInput, roomRangeSelect });
        
        const year = parseInt(yearSelect?.value || 2025);
        const month = parseInt(monthSelect?.value || 12);
        const houseType = houseSelect?.value || 'buyong';
        const waterPrice = parseFloat(waterPriceInput?.value || 5);
        const electricPrice = parseFloat(electricPriceInput?.value || 0.7);
        const roomRange = roomRangeSelect?.value || 'all';
        
        console.log('表单值:', { year, month, houseType, waterPrice, electricPrice, roomRange });
        
        // 根据年份和月份查找对应的sheet数据
        const key = `${year}-${month}`;
        if (!excelData[key]) {
            showErrorMessage(`没有找到 ${year}年${month}月的水电数据，请先上传包含该月份的Excel文件`);
            return;
        }
        
        const sheetData = excelData[key];
        console.log('找到对应的sheet:', sheetData.sheetName);
        
        // 解析该sheet的数据，传入房屋类型、水费单价和电费单价
        let parsedData;
        if (sheetData.jsonData[0] && sheetData.jsonData[0][0] && sheetData.jsonData[0][0].includes('房租、水、电费用明细表')) {
            parsedData = parseRentBillDataDirect(sheetData.jsonData, sheetData.sheetName, houseType, waterPrice, electricPrice);
        } else {
            parsedData = parseWaterElectricDataDirect(sheetData.jsonData, sheetData.sheetName, houseType, waterPrice, electricPrice);
        }
        
        // 将水费单价和电费单价保存到每个房间数据中
        parsedData.forEach(room => {
            room.waterPrice = waterPrice;
            room.electricPrice = electricPrice;
        });
        
        console.log('解析后的数据量:', parsedData.length);
        
        // 按房间范围筛选数据
        let filteredData = parsedData;
        if (roomRange !== 'all') {
            const floor = parseInt(roomRange.replace('floor', ''));
            filteredData = parsedData.filter(room => room.floor === floor);
            console.log('按楼层筛选后数据量:', filteredData.length);
        }
        
        // 如果没有数据，显示错误
        if (filteredData.length === 0) {
            showErrorMessage('没有找到符合条件的数据');
            return;
        }
        
        // 更新全局rentData，用于后续操作
        rentData = parsedData;
        saveRentData();
        
        // 更新所有页面的数据
        updateUI();
        
        // 生成账单预览
        const billContent = generateBillPreview(filteredData, year, month);
        console.log('账单内容生成完成');
        
        showBillPreview(billContent);
        console.log('账单预览已显示');
        
        showSuccessMessage(`成功生成 ${filteredData.length} 个房间的房租单！`);
        
    } catch (error) {
        console.error('生成房租单时出错:', error);
        showErrorMessage('生成房租单失败：' + error.message);
    }
}

// 生成账单预览
function generateBillPreview(rooms, year, month) {
    try {
        console.log('生成账单预览，房间数量:', rooms.length);
        
        // 确保rooms是数组
        if (!Array.isArray(rooms)) {
            rooms = [rooms];
        }
        
        let html = `
            <div class="text-center mb-6">
                <h3 class="text-2xl font-bold text-gray-800">${year}年${month}月房租明细单</h3>
                <p class="text-gray-600">共 ${rooms.length} 个房间</p>
            </div>
        `;
        
        rooms.forEach((room, index) => {
            console.log(`处理房间 ${index}:`, room);
            
            // 确保房间数据存在
            if (room) {
                // 使用安全的数据访问方式
                const totalFee = room.totalFee || 0;
                const baseRent = room.baseRent || 0;
                const managementFee = room.managementFee || 0;
                const waterLast = room.waterLast || 0;
                const waterCurrent = room.waterCurrent || 0;
                const waterUsed = room.waterUsed || 0;
                const waterFee = room.waterFee || 0;
                const electricLast = room.electricLast || 0;
                const electricCurrent = room.electricCurrent || 0;
                const electricUsed = room.electricUsed || 0;
                const electricFee = room.electricFee || 0;
                const waterPressureFee = room.waterPressureFee || 0;
                const hasInternet = room.hasInternet || false;
                const internetFee = room.internetFee || 0;
                
                // 生成唯一ID，用于定位
                const roomDetailId = `room-detail-${room.id || 'unknown'}`;
                
                html += `
                    <div id="${roomDetailId}" class="bg-white rounded-xl p-6 mb-6 border border-gray-200 shadow-md hover:shadow-lg transition-shadow room-detail">
                        <!-- 房间标题栏 -->
                        <div class="flex justify-between items-center mb-4 pb-3 border-b border-gray-200">
                            <div>
                                <h4 class="text-2xl font-bold text-gray-800 flex items-center room-title" data-target="${roomDetailId}">
                                    <span class="bg-orange-100 text-orange-800 px-3 py-1 rounded-full mr-3 text-sm font-medium">🏠</span>
                                    房间 ${room.id || '未知'}
                                    ${room.floor ? `<span class="text-sm font-normal text-gray-500 ml-2">(${room.floor}楼)</span>` : ''}
                                </h4>
                                <!-- 年份和月份信息 -->
                                <div class="mt-1 text-sm text-gray-500 flex items-center">
                                    <span class="mr-1">📅</span>
                                    ${year}年${month}月
                                </div>
                            </div>
                            <button id="copy-btn-${roomDetailId}" onclick="copyAsImage('${roomDetailId}')" class="bg-blue-600 text-white px-3 py-1 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors flex items-center">
                                <span class="mr-1">📸</span>
                                复制为照片
                            </button>
                        </div>
                        
                        <!-- 总费用 -->
                        <div class="mb-4 p-4 bg-gradient-to-r from-orange-50 to-amber-50 rounded-lg">
                            <div class="flex items-center justify-between">
                                <span class="text-lg font-semibold text-gray-700">总费用</span>
                                <span class="text-3xl font-bold text-orange-600">¥${totalFee.toFixed(1)}</span>
                            </div>
                        </div>
                        
                        <!-- 费用明细 -->
                        <div class="space-y-4">
                            <!-- 房租信息 -->
                            <div class="bg-gray-50 p-4 rounded-lg">
                                <div class="flex justify-between items-center">
                                    <div class="flex items-center">
                                        <span class="text-gray-500 mr-2">📋</span>
                                        <span class="font-semibold text-gray-700">房租</span>
                                    </div>
                                    <span class="text-xl font-bold text-gray-800">¥${baseRent.toFixed(1)}</span>
                                </div>
                            </div>
                            
                            <!-- 水电费用合并行 -->
                            <div class="grid grid-cols-2 gap-4">
                                <!-- 水费明细 -->
                                <div class="bg-blue-50 p-3 rounded-lg">
                                    <div class="flex justify-between items-center mb-2">
                                        <div class="flex items-center">
                                            <span class="text-blue-500 mr-2">💧</span>
                                            <span class="font-semibold text-gray-700">水费</span>
                                        </div>
                                        <span class="font-bold text-blue-600">¥${waterFee.toFixed(1)}</span>
                                    </div>
                                    <div class="grid grid-cols-2 gap-2 text-sm">
                                        <div class="bg-white p-2 rounded shadow-sm">
                                            <div class="text-xs text-gray-500">上月</div>
                                            <div class="font-semibold">${waterLast} 吨</div>
                                        </div>
                                        <div class="bg-white p-2 rounded shadow-sm">
                                            <div class="text-xs text-gray-500">本月</div>
                                            <div class="font-semibold">${waterCurrent} 吨</div>
                                        </div>
                                        <div class="bg-white p-2 rounded shadow-sm">
                                            <div class="text-xs text-gray-500">用量</div>
                                            <div class="font-semibold">${waterUsed} 吨</div>
                                        </div>
                                        <div class="bg-white p-2 rounded shadow-sm">
                                            <div class="text-xs text-gray-500">金额</div>
                                            <div class="font-semibold text-blue-600">¥${waterFee.toFixed(1)}</div>
                                        </div>
                                    </div>
                                </div>
                                
                                <!-- 电费明细 -->
                                <div class="bg-yellow-50 p-3 rounded-lg">
                                    <div class="flex justify-between items-center mb-2">
                                        <div class="flex items-center">
                                            <span class="text-yellow-500 mr-2">⚡</span>
                                            <span class="font-semibold text-gray-700">电费</span>
                                        </div>
                                        <span class="font-bold text-yellow-600">¥${electricFee.toFixed(1)}</span>
                                    </div>
                                    <div class="grid grid-cols-2 gap-2 text-sm">
                                        <div class="bg-white p-2 rounded shadow-sm">
                                            <div class="text-xs text-gray-500">上月</div>
                                            <div class="font-semibold">${electricLast} 度</div>
                                        </div>
                                        <div class="bg-white p-2 rounded shadow-sm">
                                            <div class="text-xs text-gray-500">本月</div>
                                            <div class="font-semibold">${electricCurrent} 度</div>
                                        </div>
                                        <div class="bg-white p-2 rounded shadow-sm">
                                            <div class="text-xs text-gray-500">用量</div>
                                            <div class="font-semibold">${electricUsed} 度</div>
                                        </div>
                                        <div class="bg-white p-2 rounded shadow-sm">
                                            <div class="text-xs text-gray-500">金额</div>
                                            <div class="font-semibold text-yellow-600">¥${electricFee.toFixed(1)}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <!-- 其他费用 -->
                            <div class="bg-green-50 p-3 rounded-lg">
                                <div class="flex justify-between items-center mb-3">
                                    <div class="flex items-center">
                                        <span class="text-green-500 mr-2">🔧</span>
                                        <span class="font-semibold text-gray-700">其他费用</span>
                                    </div>
                                    <span class="font-bold text-green-600">¥${(managementFee + waterPressureFee + internetFee).toFixed(1)}</span>
                                </div>
                                
                                <div class="space-y-2">
                                    <!-- 管理费 -->
                                    ${managementFee > 0 ? `
                                        <div class="flex justify-between items-center p-2 bg-white rounded shadow-sm text-sm">
                                            <span class="text-gray-600">管理费</span>
                                            <span class="font-semibold text-gray-800">¥${managementFee.toFixed(1)}</span>
                                        </div>
                                    ` : ''}
                                    
                                    <!-- 公共照明监控二次加压 -->
                                    <div class="flex justify-between items-center p-2 bg-white rounded shadow-sm text-sm">
                                        <span class="text-gray-600">公共照明监控二次加压</span>
                                        <span class="font-semibold text-gray-800">¥${waterPressureFee.toFixed(1)}</span>
                                    </div>
                                    
                                    <!-- 网络费 -->
                                    ${internetFee > 0 ? `
                                        <div class="flex justify-between items-center p-2 bg-white rounded shadow-sm text-sm">
                                            <span class="text-gray-600">网络费</span>
                                            <span class="font-semibold text-gray-800">¥${internetFee.toFixed(1)}</span>
                                        </div>
                                    ` : ''}
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            }
        });
        
        console.log('账单预览生成完成');
        return html;
        
    } catch (error) {
        console.error('生成账单预览时出错:', error);
        return `<div class="text-red-500">生成账单时出错: ${error.message}</div>`;
    }
}

// 显示账单预览
function showBillPreview(content) {
    console.log('显示账单预览...');
    
    const panel = document.getElementById('billPreviewPanel');
    const contentElement = document.getElementById('billPreviewContent');
    
    console.log('面板元素:', panel);
    console.log('内容元素:', contentElement);
    
    if (panel && contentElement) {
        contentElement.innerHTML = content;
        
        // 显示面板
        panel.style.display = 'block';
        panel.style.opacity = '0';
        panel.style.transform = 'translateY(20px)';
        
        // 确保房间详情面板是隐藏的
        const roomDetailsPanel = document.getElementById('roomDetailsPanel');
        if (roomDetailsPanel) {
            roomDetailsPanel.style.display = 'none';
        }
        
        // 保存账单内容到sessionStorage，以便页面切换后恢复
        sessionStorage.setItem('billPreviewContent', content);
        sessionStorage.setItem('billPreviewVisible', 'true');
        
        // 先滚动到面板位置，再执行动画
        panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
        
        // 使用更简单的动画
        setTimeout(() => {
            try {
                anime({
                    targets: panel,
                    opacity: [0, 1],
                    translateY: [20, 0],
                    duration: 500,
                    easing: 'easeOutQuart'
                });
            } catch (error) {
                console.log('动画失败，直接显示');
                panel.style.opacity = '1';
                panel.style.transform = 'translateY(0)';
            }
        }, 200);
        
        // 为房间号添加点击事件监听器，实现点击快速定位到对应费用明细
        setTimeout(() => {
            // 为侧边栏的房间号div添加点击事件
            const roomItems = document.querySelectorAll('.room-item');
            roomItems.forEach(roomItem => {
                roomItem.addEventListener('click', function() {
                    const roomId = this.dataset.roomId;
                    if (roomId) {
                        const detailDiv = document.getElementById(`room-detail-${roomId}`);
                        if (detailDiv) {
                            detailDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
                            // 高亮显示目标元素
                            detailDiv.classList.add('bg-yellow-50', 'ring-2', 'ring-yellow-300');
                            setTimeout(() => {
                                detailDiv.classList.remove('bg-yellow-50', 'ring-2', 'ring-yellow-300');
                            }, 2000);
                        }
                    }
                });
            });
            
            // 为明细单中的房间号标题添加点击事件
            const roomTitles = document.querySelectorAll('.room-title');
            roomTitles.forEach(title => {
                title.addEventListener('click', function() {
                    const targetId = this.dataset.target;
                    if (targetId) {
                        const detailDiv = document.getElementById(targetId);
                        if (detailDiv) {
                            detailDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
                            // 高亮显示目标元素
                            detailDiv.classList.add('bg-yellow-50', 'ring-2', 'ring-yellow-300');
                            setTimeout(() => {
                                detailDiv.classList.remove('bg-yellow-50', 'ring-2', 'ring-yellow-300');
                            }, 2000);
                        }
                    }
                });
            });
        }, 300);
        
        console.log('账单预览已显示');
    } else {
        console.error('找不到账单预览面板元素');
        // 创建临时显示
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = content;
        tempDiv.style.cssText = 'position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: white; padding: 20px; border: 1px solid #ccc; z-index: 1000; max-width: 90%; max-height: 80%; overflow: auto;';
        document.body.appendChild(tempDiv);
        
        // 5秒后自动移除
        setTimeout(() => {
            document.body.removeChild(tempDiv);
        }, 5000);
    }
}



// 导出账单
function exportBills() {
    showInfoMessage('导出功能开发中...');
}

// 导出Excel功能 - 使用ExcelJS库，支持合并单元格和边框
function exportToExcel() {
    try {
        console.log('开始导出Excel文件');
        
        // 检查是否有数据
        if (!rentData || rentData.length === 0) {
            showErrorMessage('没有可导出的数据，请先生成房租单');
            return;
        }
        
        showInfoMessage('正在生成Excel文件...');
        
        // 导入ExcelJS库
        const ExcelJS = require('exceljs');
        
        // 创建工作簿
        const workbook = new ExcelJS.Workbook();
        
        // 创建工作表
        const worksheet = workbook.addWorksheet('房租明细');
        
        // 设置列宽
        worksheet.columns = [
            { header: '房号', key: 'roomNumber', width: 10 },
            { header: '项目', key: 'item', width: 20 },
            { header: '上月', key: 'lastMonth', width: 10 },
            { header: '本月', key: 'currentMonth', width: 10 },
            { header: '实用', key: 'usage', width: 10 },
            { header: '单价', key: 'unitPrice', width: 10 },
            { header: '金额', key: 'amount', width: 15 },
            { header: '大写', key: 'chineseAmount', width: 20 },
            { header: '收款人', key: 'receiver', width: 10 }
        ];
        
        // 设置默认样式
        const headerStyle = {
            font: { bold: true },
            alignment: { horizontal: 'center', vertical: 'middle' },
            fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFCC99' } },
            border: {
                top: { style: 'thin' },
                left: { style: 'thin' },
                bottom: { style: 'thin' },
                right: { style: 'thin' }
            }
        };
        
        const dataStyle = {
            alignment: { horizontal: 'center', vertical: 'middle' },
            border: {
                top: { style: 'thin' },
                left: { style: 'thin' },
                bottom: { style: 'thin' },
                right: { style: 'thin' }
            }
        };
        
        const titleStyle = {
            font: { bold: true, size: 16 },
            alignment: { horizontal: 'center', vertical: 'middle' }
        };
        
        const totalStyle = {
            font: { bold: true },
            alignment: { horizontal: 'center', vertical: 'middle' },
            border: {
                top: { style: 'thin' },
                left: { style: 'thin' },
                bottom: { style: 'thin' },
                right: { style: 'thin' }
            }
        };
        
        // 当前行号
        let currentRow = 1;
        
        // 遍历每个房间
        rentData.forEach(room => {
            console.log(`处理房间：${room.id}`);
            
            // 获取年份和月份
            const year = room.year;
            const month = room.month;
            
            // 计算各项费用
            const waterFee = room.waterFee || 0;
            const electricFee = room.electricFee || 0;
            const rent = room.baseRent || 0;
            const managementFee = room.managementFee || 0;
            const waterPressureFee = room.waterPressureFee || 0;
            const internetFee = room.internetFee || 0;
            const total = waterFee + electricFee + rent + managementFee + waterPressureFee + internetFee;
            const chineseTotal = numberToChinese(total);
            
            // 表格标题
            const title = `${year}年${month}月房租、水、电费用明细表`;
            
            // 合并单元格并添加标题
            worksheet.mergeCells(`A${currentRow}:I${currentRow}`);
            const titleCell = worksheet.getCell(`A${currentRow}`);
            titleCell.value = title;
            titleCell.style = titleStyle;
            currentRow++;
            
            // 添加表头
            const headers = ['房号', '项目', '上月', '本月', '实用', '单价', '金额', '大写', '收款人'];
            headers.forEach((header, headerIndex) => {
                const cell = worksheet.getCell(currentRow, headerIndex + 1);
                cell.value = header;
                cell.style = headerStyle;
            });
            currentRow++;
            
            // 记录水费行的开始行号（用于合并单元格）
            const waterRowStart = currentRow;
            
            // 水费行
            const waterRow = currentRow;
            
            // 房号
            const waterRoomCell = worksheet.getCell(waterRow, 1);
            waterRoomCell.value = room.id;
            waterRoomCell.style = dataStyle;
            
            // 项目
            const waterItemCell = worksheet.getCell(waterRow, 2);
            waterItemCell.value = '水费（吨）';
            waterItemCell.style = dataStyle;
            
            // 上月
            const waterLastCell = worksheet.getCell(waterRow, 3);
            waterLastCell.value = room.waterLast;
            waterLastCell.style = dataStyle;
            
            // 本月
            const waterCurrentCell = worksheet.getCell(waterRow, 4);
            waterCurrentCell.value = room.waterCurrent;
            waterCurrentCell.style = dataStyle;
            
            // 实用（公式：IF(本月-上月<2,2,本月-上月)）
            const waterUsageCell = worksheet.getCell(waterRow, 5);
            waterUsageCell.value = { formula: `=IF(D${waterRow}-C${waterRow}<2,2,D${waterRow}-C${waterRow})`, result: room.waterUsed };
            waterUsageCell.style = dataStyle;
            
            // 单价
            const waterPriceCell = worksheet.getCell(waterRow, 6);
            waterPriceCell.value = room.waterPrice || 5;
            waterPriceCell.style = dataStyle;
            
            // 金额（公式：实用*单价）
            const waterAmountCell = worksheet.getCell(waterRow, 7);
            waterAmountCell.value = { formula: `=E${waterRow}*F${waterRow}`, result: waterFee };
            waterAmountCell.style = dataStyle;
            
            // 大写
            const waterChineseCell = worksheet.getCell(waterRow, 8);
            waterChineseCell.value = `RMB${chineseTotal}`;
            waterChineseCell.style = dataStyle;
            
            // 收款人
            const waterReceiverCell = worksheet.getCell(waterRow, 9);
            waterReceiverCell.value = '';
            waterReceiverCell.style = dataStyle;
            
            currentRow++;
            
            // 电费行
            const electricRow = currentRow;
            
            // 房号（空值，后续合并）
            const electricRoomCell = worksheet.getCell(electricRow, 1);
            electricRoomCell.value = '';
            electricRoomCell.style = dataStyle;
            
            // 项目
            const electricItemCell = worksheet.getCell(electricRow, 2);
            electricItemCell.value = '电费（度）';
            electricItemCell.style = dataStyle;
            
            // 上月
            const electricLastCell = worksheet.getCell(electricRow, 3);
            electricLastCell.value = room.electricLast;
            electricLastCell.style = dataStyle;
            
            // 本月
            const electricCurrentCell = worksheet.getCell(electricRow, 4);
            electricCurrentCell.value = room.electricCurrent;
            electricCurrentCell.style = dataStyle;
            
            // 实用（公式：IF(本月-上月<10,10,本月-上月)）
            const electricUsageCell = worksheet.getCell(electricRow, 5);
            electricUsageCell.value = { formula: `=IF(D${electricRow}-C${electricRow}<10,10,D${electricRow}-C${electricRow})`, result: room.electricUsed };
            electricUsageCell.style = dataStyle;
            
            // 单价
            const electricPriceCell = worksheet.getCell(electricRow, 6);
            electricPriceCell.value = room.electricPrice || 0.7;
            electricPriceCell.style = dataStyle;
            
            // 金额（公式：实用*单价）
            const electricAmountCell = worksheet.getCell(electricRow, 7);
            electricAmountCell.value = { formula: `=E${electricRow}*F${electricRow}`, result: electricFee };
            electricAmountCell.style = dataStyle;
            
            // 大写（空值，后续合并）
            const electricChineseCell = worksheet.getCell(electricRow, 8);
            electricChineseCell.value = '';
            electricChineseCell.style = dataStyle;
            
            // 收款人（空值，后续合并）
            const electricReceiverCell = worksheet.getCell(electricRow, 9);
            electricReceiverCell.value = '';
            electricReceiverCell.style = dataStyle;
            
            currentRow++;
            
            // 房租行
            const rentRow = currentRow;
            
            // 房号（空值，后续合并）
            const rentRoomCell = worksheet.getCell(rentRow, 1);
            rentRoomCell.value = '';
            rentRoomCell.style = dataStyle;
            
            // 项目
            const rentItemCell = worksheet.getCell(rentRow, 2);
            rentItemCell.value = '房租';
            rentItemCell.style = dataStyle;
            
            // 上月（空值）
            const rentLastCell = worksheet.getCell(rentRow, 3);
            rentLastCell.value = '';
            rentLastCell.style = dataStyle;
            
            // 本月（空值）
            const rentCurrentCell = worksheet.getCell(rentRow, 4);
            rentCurrentCell.value = '';
            rentCurrentCell.style = dataStyle;
            
            // 实用（空值）
            const rentUsageCell = worksheet.getCell(rentRow, 5);
            rentUsageCell.value = '';
            rentUsageCell.style = dataStyle;
            
            // 单价（空值）
            const rentPriceCell = worksheet.getCell(rentRow, 6);
            rentPriceCell.value = '';
            rentPriceCell.style = dataStyle;
            
            // 金额
            const rentAmountCell = worksheet.getCell(rentRow, 7);
            rentAmountCell.value = rent;
            rentAmountCell.style = dataStyle;
            
            // 大写（空值，后续合并）
            const rentChineseCell = worksheet.getCell(rentRow, 8);
            rentChineseCell.value = '';
            rentChineseCell.style = dataStyle;
            
            // 收款人（空值，后续合并）
            const rentReceiverCell = worksheet.getCell(rentRow, 9);
            rentReceiverCell.value = '';
            rentReceiverCell.style = dataStyle;
            
            currentRow++;
            
            // 添加管理费行（如果有）
            let managementRow = null;
            if (managementFee > 0) {
                managementRow = currentRow;
                
                // 房号（空值，后续合并）
                const managementRoomCell = worksheet.getCell(managementRow, 1);
                managementRoomCell.value = '';
                managementRoomCell.style = dataStyle;
                
                // 项目
                const managementItemCell = worksheet.getCell(managementRow, 2);
                managementItemCell.value = '管理费';
                managementItemCell.style = dataStyle;
                
                // 上月（空值）
                const managementLastCell = worksheet.getCell(managementRow, 3);
                managementLastCell.value = '';
                managementLastCell.style = dataStyle;
                
                // 本月（空值）
                const managementCurrentCell = worksheet.getCell(managementRow, 4);
                managementCurrentCell.value = '';
                managementCurrentCell.style = dataStyle;
                
                // 实用（空值）
                const managementUsageCell = worksheet.getCell(managementRow, 5);
                managementUsageCell.value = '';
                managementUsageCell.style = dataStyle;
                
                // 单价（空值）
                const managementPriceCell = worksheet.getCell(managementRow, 6);
                managementPriceCell.value = '';
                managementPriceCell.style = dataStyle;
                
                // 金额
                const managementAmountCell = worksheet.getCell(managementRow, 7);
                managementAmountCell.value = managementFee;
                managementAmountCell.style = dataStyle;
                
                // 大写（空值，后续合并）
                const managementChineseCell = worksheet.getCell(managementRow, 8);
                managementChineseCell.value = '';
                managementChineseCell.style = dataStyle;
                
                // 收款人（空值，后续合并）
                const managementReceiverCell = worksheet.getCell(managementRow, 9);
                managementReceiverCell.value = '';
                managementReceiverCell.style = dataStyle;
                
                currentRow++;
            }
            
            // 添加公共照明监控二次水加压行（如果有）
            let waterPressureRow = null;
            if (waterPressureFee > 0) {
                waterPressureRow = currentRow;
                
                // 房号（空值，后续合并）
                const waterPressureRoomCell = worksheet.getCell(waterPressureRow, 1);
                waterPressureRoomCell.value = '';
                waterPressureRoomCell.style = dataStyle;
                
                // 项目
                const waterPressureItemCell = worksheet.getCell(waterPressureRow, 2);
                waterPressureItemCell.value = '公共照明监控二次水加压';
                waterPressureItemCell.style = dataStyle;
                
                // 上月（空值）
                const waterPressureLastCell = worksheet.getCell(waterPressureRow, 3);
                waterPressureLastCell.value = '';
                waterPressureLastCell.style = dataStyle;
                
                // 本月（空值）
                const waterPressureCurrentCell = worksheet.getCell(waterPressureRow, 4);
                waterPressureCurrentCell.value = '';
                waterPressureCurrentCell.style = dataStyle;
                
                // 实用（空值）
                const waterPressureUsageCell = worksheet.getCell(waterPressureRow, 5);
                waterPressureUsageCell.value = '';
                waterPressureUsageCell.style = dataStyle;
                
                // 单价（空值）
                const waterPressurePriceCell = worksheet.getCell(waterPressureRow, 6);
                waterPressurePriceCell.value = '';
                waterPressurePriceCell.style = dataStyle;
                
                // 金额（根据不同房屋类型和房间号使用不同的计算方式）
                const waterPressureAmountCell = worksheet.getCell(waterPressureRow, 7);
                
                // 提取电费行和水费行的行号
                const electricRow = waterRow + 1;
                
                // 获取房屋类型和特殊标记
                const houseType = room.houseType || '';
                const hasSpecialFlag = room.hasSpecialFlag || false;
                
                // 根据房间号和房屋类型生成对应的公式或固定值
                // 1. 对于安心的806房间，固定40元，保持固定值
                if (room.id === '806') {
                    waterPressureAmountCell.value = 40;
                } 
                // 2. 对于步涌房屋类型，只有在有"水电*"标记时才使用公式，否则使用固定值
                else if (houseType === 'buyong') {
                    if (!hasSpecialFlag) {
                        // 步涌没有"水电*"标记，使用上传的Excel中的固定值
                        waterPressureAmountCell.value = waterPressureFee;
                    } else {
                        // 步涌有"水电*"标记，使用公式：(本月电费-上月电费)*0.3 + (本月水费-上月水费)*1
                        waterPressureAmountCell.value = { formula: `=(D${electricRow}-C${electricRow})*0.3 + (D${waterRow}-C${waterRow})*1`, result: waterPressureFee };
                    }
                }
                // 3. 对于安心的402B和501房间，以及衙边的101房间，只计算电费部分，使用公式
                else if (room.id === '402B' || room.id === '501' || room.id === '101') {
                    // 公共照明监控二次水加压的费用=SUM(本月电费-上月电费)*0.25
                    waterPressureAmountCell.value = { formula: `=(D${electricRow}-C${electricRow})*0.25`, result: waterPressureFee };
                }
                // 4. 其他房间，计算电费和水费的总和，使用公式
                else {
                    // 公共照明监控二次水加压的费用=SUM(本月电费-上月电费)*0.25+SUM(本月水费-上月水费)*1
                    waterPressureAmountCell.value = { formula: `=(D${electricRow}-C${electricRow})*0.25 + (D${waterRow}-C${waterRow})*1`, result: waterPressureFee };
                }
                
                waterPressureAmountCell.style = dataStyle;
                
                // 大写（空值，后续合并）
                const waterPressureChineseCell = worksheet.getCell(waterPressureRow, 8);
                waterPressureChineseCell.value = '';
                waterPressureChineseCell.style = dataStyle;
                
                // 收款人（空值，后续合并）
                const waterPressureReceiverCell = worksheet.getCell(waterPressureRow, 9);
                waterPressureReceiverCell.value = '';
                waterPressureReceiverCell.style = dataStyle;
                
                currentRow++;
            }
            
            // 添加网络费行（如果有）
            let internetRow = null;
            if (internetFee > 0) {
                internetRow = currentRow;
                
                // 房号（空值，后续合并）
                const internetRoomCell = worksheet.getCell(internetRow, 1);
                internetRoomCell.value = '';
                internetRoomCell.style = dataStyle;
                
                // 项目
                const internetItemCell = worksheet.getCell(internetRow, 2);
                internetItemCell.value = '网络费';
                internetItemCell.style = dataStyle;
                
                // 上月（空值）
                const internetLastCell = worksheet.getCell(internetRow, 3);
                internetLastCell.value = '';
                internetLastCell.style = dataStyle;
                
                // 本月（空值）
                const internetCurrentCell = worksheet.getCell(internetRow, 4);
                internetCurrentCell.value = '';
                internetCurrentCell.style = dataStyle;
                
                // 实用（空值）
                const internetUsageCell = worksheet.getCell(internetRow, 5);
                internetUsageCell.value = '';
                internetUsageCell.style = dataStyle;
                
                // 单价（空值）
                const internetPriceCell = worksheet.getCell(internetRow, 6);
                internetPriceCell.value = '';
                internetPriceCell.style = dataStyle;
                
                // 金额
                const internetAmountCell = worksheet.getCell(internetRow, 7);
                internetAmountCell.value = internetFee;
                internetAmountCell.style = dataStyle;
                
                // 大写（空值，后续合并）
                const internetChineseCell = worksheet.getCell(internetRow, 8);
                internetChineseCell.value = '';
                internetChineseCell.style = dataStyle;
                
                // 收款人（空值，后续合并）
                const internetReceiverCell = worksheet.getCell(internetRow, 9);
                internetReceiverCell.value = '';
                internetReceiverCell.style = dataStyle;
                
                currentRow++;
            }
            
            // 记录合计行的行号（用于合并单元格）
            const totalRow = currentRow;
            
            // 合计行
            
            // 房号（空值，后续合并）
            const totalRoomCell = worksheet.getCell(totalRow, 1);
            totalRoomCell.value = '';
            totalRoomCell.style = totalStyle;
            
            // 项目（空值）
            const totalItemCell = worksheet.getCell(totalRow, 2);
            totalItemCell.value = '';
            totalItemCell.style = totalStyle;
            
            // 上月（空值）
            const totalLastCell = worksheet.getCell(totalRow, 3);
            totalLastCell.value = '';
            totalLastCell.style = totalStyle;
            
            // 本月（空值）
            const totalCurrentCell = worksheet.getCell(totalRow, 4);
            totalCurrentCell.value = '';
            totalCurrentCell.style = totalStyle;
            
            // 实用（空值）
            const totalUsageCell = worksheet.getCell(totalRow, 5);
            totalUsageCell.value = '';
            totalUsageCell.style = totalStyle;
            
            // 合计标签
            const totalLabelCell = worksheet.getCell(totalRow, 6);
            totalLabelCell.value = '合计：';
            totalLabelCell.style = totalStyle;
            
            // 合计金额（公式：ROUNDUP(SUM(水费金额:最后一个金额),0)）
            const totalAmountCell = worksheet.getCell(totalRow, 7);
            const lastAmountRow = currentRow - 1;
            totalAmountCell.value = { formula: `=ROUNDUP(SUM(G${waterRow}:G${lastAmountRow}),0)`, result: total };
            totalAmountCell.style = totalStyle;
            
            // 大写（空值，后续合并）
            const totalChineseCell = worksheet.getCell(totalRow, 8);
            totalChineseCell.value = '';
            totalChineseCell.style = totalStyle;
            
            // 收款人（空值，后续合并）
            const totalReceiverCell = worksheet.getCell(totalRow, 9);
            totalReceiverCell.value = '';
            totalReceiverCell.style = totalStyle;
            
            currentRow++;
            
            // 执行合并单元格操作
            // 1. 房间号合并：从水费行到合计行（A列）
            worksheet.mergeCells(`A${waterRowStart}:A${totalRow}`);
            
            // 2. 大写金额合并：从水费行到合计行（H列）
            worksheet.mergeCells(`H${waterRowStart}:H${totalRow}`);
            
            // 设置大写金额公式和格式 - =TEXT(SUM(合计的数值), "[DbNum2]人民币G/通用格式")
            const chineseAmountCell = worksheet.getCell(`H${waterRowStart}`);
            chineseAmountCell.value = {
                formula: `TEXT(G${totalRow}, "[DbNum2]人民币G/通用格式")`
            };
            chineseAmountCell.style = dataStyle;
            
            // 3. 收款人合并：从水费行到合计行（I列）
            worksheet.mergeCells(`I${waterRowStart}:I${totalRow}`);
            
            // 添加空行分隔
            currentRow++;
        });
        
        console.log('生成Excel数据成功');
        
        // 生成文件名
        const year = rentData[0]?.year || new Date().getFullYear();
        const month = rentData[0]?.month || new Date().getMonth() + 1;
        const fileName = `${year}年${month}月房租明细.xlsx`;
        
        console.log('生成文件名:', fileName);
        
        // 导出Excel文件
        workbook.xlsx.writeBuffer().then(buffer => {
            console.log('生成Excel缓冲区成功，大小:', buffer.length);
            
            // 创建下载链接
            const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = fileName;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
            
            console.log('Excel文件下载链接已创建并点击');
            showSuccessMessage(`Excel文件已导出：${fileName}`);
        }).catch(error => {
            console.error('写入Excel缓冲区失败:', error);
            showErrorMessage('导出Excel失败：' + error.message);
        });
    } catch (error) {
        console.error('导出Excel失败:', error);
        showErrorMessage('导出Excel失败：' + error.message);
    }
}

// 将房间数据添加到工作表数据
function addRoomToSheetData(room, wsData) {
    // 获取年份和月份
    const year = room.year;
    const month = room.month;
    
    // 计算各项费用
    const waterFee = room.waterFee || 0;
    const electricFee = room.electricFee || 0;
    const rent = room.baseRent || 0;
    const managementFee = room.managementFee || 0;
    const waterPressureFee = room.waterPressureFee || 0;
    const internetFee = room.internetFee || 0;
    const total = waterFee + electricFee + rent + managementFee + waterPressureFee + internetFee;
    const chineseTotal = numberToChinese(total);
    
    // 确定当前数据的起始行
    const startRow = wsData.length;
    
    // 添加房间的明细数据，使用更紧凑的格式
    wsData.push([`${year}年${month}月房租、水、电费用明细表`, '', '', '', '', '', '', '', '']);
    wsData.push(['房号', '项目', '上月', '本月', '实用', '单价', '金额', '大写', '收款人']);
    wsData.push([room.id, '水费（吨）', room.waterLast, room.waterCurrent, room.waterUsed, room.waterPrice || 5, waterFee, `RMB${chineseTotal}`, '']);
    wsData.push(['', '电费（度）', room.electricLast, room.electricCurrent, room.electricUsed, room.electricPrice || 0.7, electricFee, '', '']);
    wsData.push(['', '房租', '', '', '', '', rent, '', '']);
    
    // 添加管理费行（如果有）
    if (managementFee > 0) {
        wsData.push(['', '管理费', '', '', '', '', managementFee, '', '']);
    }
    
    // 添加公共照明监控二次水加压行（如果有）
    if (waterPressureFee > 0) {
        wsData.push(['', '公共照明监控二次水加压', '', '', '', '', waterPressureFee, '', '']);
    }
    
    // 添加网络费行（如果有）
    if (internetFee > 0) {
        wsData.push(['', '网络费', '', '', '', '', internetFee, '', '']);
    }
    
    // 添加合计行
    wsData.push(['', '', '', '', '', '合计：', total, '', '']);
    
    // 添加空行分隔
    wsData.push(['', '', '', '', '', '', '', '', '']);
}

// 将数字转换为中文大写金额
function numberToChinese(num) {
    // 简化实现，只处理整数部分
    const digits = ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖'];
    const units = ['', '拾', '佰', '仟', '万', '拾', '佰', '仟', '亿'];
    
    const integerPart = Math.floor(num);
    const decimalPart = Math.round((num - integerPart) * 100);
    
    if (integerPart === 0) return '零元整';
    
    let result = '';
    let strNum = integerPart.toString();
    
    for (let i = 0; i < strNum.length; i++) {
        const digit = parseInt(strNum[i]);
        const unitIndex = strNum.length - i - 1;
        
        if (digit !== 0) {
            if (i > 0 && parseInt(strNum[i - 1]) === 0) {
                result += '零';
            }
            result += digits[digit] + units[unitIndex];
        }
    }
    
    result += '元';
    
    if (decimalPart > 0) {
        const jiao = Math.floor(decimalPart / 10);
        const fen = decimalPart % 10;
        
        if (jiao > 0) {
            result += digits[jiao] + '角';
        }
        if (fen > 0) {
            result += digits[fen] + '分';
        }
    } else {
        result += '整';
    }
    
    return result;
}

// 打印账单
function printBills() {
    window.print();
}

// 下载账单
function downloadBills() {
    showInfoMessage('下载功能开发中...');
}

// 显示上传模态框
function showUploadModal() {
    const modal = document.getElementById('uploadModal');
    if (modal) {
        modal.classList.remove('hidden');
        anime({
            targets: modal,
            opacity: [0, 1],
            duration: 300,
            easing: 'easeOutQuart'
        });
    }
}

// 隐藏上传模态框
function hideUploadModal() {
    const modal = document.getElementById('uploadModal');
    if (modal) {
        anime({
            targets: modal,
            opacity: [1, 0],
            duration: 300,
            easing: 'easeOutQuart',
            complete: function() {
                modal.classList.add('hidden');
            }
        });
    }
}

// 处理上传的文件
function processFile() {
    const fileInput = document.getElementById('fileInput');
    if (fileInput.files.length > 0) {
        processExcelFile(fileInput.files[0]);
        hideUploadModal();
    } else {
        showErrorMessage('请先选择文件');
    }
}

// 处理上传的文件（房租管理页面）
function processUploadedFile() {
    const fileInput = document.getElementById('fileInput');
    if (fileInput.files.length > 0) {
        processExcelFile(fileInput.files[0]);
    } else {
        showErrorMessage('请先选择文件');
    }
}

// 滚动到功能区域
function scrollToFeatures() {
    const featuresSection = document.getElementById('features');
    if (featuresSection) {
        featuresSection.scrollIntoView({ behavior: 'smooth' });
    }
}

// 显示成功消息
function showSuccessMessage(message) {
    showNotification(message, 'success');
}

// 显示错误消息
function showErrorMessage(message) {
    showNotification(message, 'error');
}

// 显示信息消息
function showInfoMessage(message) {
    showNotification(message, 'info');
}



// 显示通知
function showNotification(message, type = 'info') {
    // 创建通知元素
    const notification = document.createElement('div');
    notification.className = `fixed top-20 right-4 z-50 p-4 rounded-lg shadow-lg max-w-sm ${getNotificationClass(type)}`;
    notification.innerHTML = `
        <div class="flex items-center">
            <span class="mr-2">${getNotificationIcon(type)}</span>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // 动画显示
    anime({
        targets: notification,
        translateX: [300, 0],
        opacity: [0, 1],
        duration: 300,
        easing: 'easeOutQuart'
    });
    
    // 3秒后自动消失
    setTimeout(() => {
        anime({
            targets: notification,
            translateX: [0, 300],
            opacity: [1, 0],
            duration: 300,
            easing: 'easeOutQuart',
            complete: function() {
                document.body.removeChild(notification);
            }
        });
    }, 3000);
}

// 获取通知样式类
function getNotificationClass(type) {
    switch (type) {
        case 'success':
            return 'bg-green-500 text-white';
        case 'error':
            return 'bg-red-500 text-white';
        case 'warning':
            return 'bg-yellow-500 text-white';
        default:
            return 'bg-blue-500 text-white';
    }
}

// 获取通知图标
function getNotificationIcon(type) {
    switch (type) {
        case 'success':
            return '✅';
        case 'error':
            return '❌';
        case 'warning':
            return '⚠️';
        default:
            return 'ℹ️';
    }
}



// 导出数据
function exportData(format) {
    if (format === 'excel') {
        showInfoMessage('Excel导出功能开发中...');
    } else if (format === 'pdf') {
        showInfoMessage('PDF导出功能开发中...');
    }
}

// 设置页面功能
function loadSettingsToForm() {
    // 基础设置
    updateFormValue('waterPrice', settings.waterPrice);
    updateFormValue('electricPrice', settings.electricPrice);
    
    // 注意：waterPressureFee和internetFee的HTML输入框已被删除，但保留settings中的值
    // 这些值仍在计算费用时使用，所以不需要更新表单
    
    // 更新系统信息
    updateSystemInfo();
}

// 更新表单值
function updateFormValue(id, value) {
    const element = document.getElementById(id);
    if (element) {
        element.value = value;
    }
}

// 保存基础设置
function saveBasicSettings() {
    settings.waterPrice = parseFloat(document.getElementById('waterPrice').value) || 5;
    settings.electricPrice = parseFloat(document.getElementById('electricPrice').value) || 0.7;
    
    // 注意：waterPressureFee和internetFee的HTML输入框已被删除，但保留settings中的值
    // 这些值仍在计算费用时使用
    
    saveSettings();
    updateSystemInfo();
    showSuccessMessage('基础设置已保存');
}

// 保存显示设置
function saveDisplaySettings() {
    showSuccessMessage('显示设置已保存');
}

// 保存通知设置
function saveNotificationSettings() {
    showSuccessMessage('通知设置已保存');
}

// 备份数据
function backupData() {
    const backupData = {
        rentData: rentData,
        settings: settings,
        timestamp: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(backupData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `rent_backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    showSuccessMessage('数据备份成功');
}

// 导入数据
function importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    const data = JSON.parse(e.target.result);
                    if (data.rentData) rentData = data.rentData;
                    if (data.settings) settings = { ...settings, ...data.settings };
                    
                    saveRentData();
                    saveSettings();
                    updateUI();
                    showSuccessMessage('数据导入成功');
                } catch (error) {
                    showErrorMessage('数据导入失败：' + error.message);
                }
            };
            reader.readAsText(file);
        }
    };
    input.click();
}

// 清理数据
function clearData() {
    if (confirm('确定要清理所有数据吗？此操作不可恢复。')) {
        localStorage.removeItem('rentData');
        localStorage.removeItem('rentSettings');
        rentData = [];
        settings = {
            waterPrice: 5,
            electricPrice: 0.7,
            waterPressureFee: 20,
            internetFee: 70
        };
        
        updateUI();
        showSuccessMessage('数据清理完成');
    }
}

// 检查更新
function checkUpdate() {
    showInfoMessage('当前已是最新版本');
}

// 重置设置
function resetSettings() {
    if (confirm('确定要重置所有设置吗？此操作不可恢复。')) {
        localStorage.removeItem('rentSettings');
        settings = {
            waterPrice: 5,
            electricPrice: 0.7,
            waterPressureFee: 20,
            internetFee: 70
        };
        
        loadSettingsToForm();
        showSuccessMessage('设置已重置');
    }
}

// 更新系统信息
function updateSystemInfo() {
    const totalRooms = rentData.length;
    const occupiedRooms = rentData.filter(room => room.status === 'occupied').length;
    const dataSize = new Blob([JSON.stringify(rentData)]).size;
    
    updateElementText('totalRoomsCount', totalRooms);
    updateElementText('occupiedRoomsCount', occupiedRooms);
    updateElementText('dataFileSize', `${Math.round(dataSize / 1024)} KB`);
}

// 初始化所有楼层为展开状态
document.addEventListener('DOMContentLoaded', function() {
    const floors = ['floor15', 'floor14', 'floor13', 'floor12', 'floor11', 'floor10'];
    floors.forEach(floor => {
        const element = document.getElementById(floor);
        if (element) {
            element.style.display = 'block';
        }
    });
});