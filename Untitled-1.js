// 解析水电表数据
function parseWaterElectricData(data) {
    // 从第一行提取月份和年份信息
    let year = 2025;
    let month = 12;
    
    if (data[0] && data[0][0]) {
        const title = data[0][0].toString();
        // 匹配标题中的年份和月份，例如："25年12月份水电表登记明细表"
        const yearMatch = title.match(/(\d{2})年/);
        const monthMatch = title.match(/(\d{1,2})月份/);
        
        if (yearMatch) {
            year = 2000 + parseInt(yearMatch[1]);
        }
        if (monthMatch) {
            month = parseInt(monthMatch[1]);
        }
    }
    
    const headers = data[1]; // 第二行是表头
    const rows = data.slice(2); // 从第三行开始是数据
    
    const parsedData = [];
    
    rows.forEach(row => {
        if (row.length > 0 && row[0]) {
            // 严格按照Excel列结构解析数据
            const roomData = {
                id: row[0] || '', // A列 - 房号
                floor: Math.floor(parseInt(row[0]) / 100) || 0, // 从房号提取楼层
                room: row[0] || '', // A列 - 房号
                // 水费数据
                waterLast: parseFloat(row[2]) || 0, // C列 - 上月水表
                waterCurrent: parseFloat(row[4]) || 0, // E列 - 本月水表
                waterUsed: (parseFloat(row[4]) || 0) - (parseFloat(row[2]) || 0), // 实用水量 = 本月-上月
                waterFee: parseFloat(row[6]) || 0, // G列 - 本月水费
                // 电费数据
                electricLast: parseFloat(row[1]) || 0, // B列 - 上月电表
                electricCurrent: parseFloat(row[3]) || 0, // D列 - 本月电表
                electricUsed: (parseFloat(row[3]) || 0) - (parseFloat(row[1]) || 0), // 实用电量 = 本月-上月
                electricFee: parseFloat(row[5]) || 0, // F列 - 本月电费
                // 房租数据
                managementFee: parseFloat(row[7]) || 0, // H列 - 管理费
                baseRent: (parseFloat(row[7]) || 0) + (parseFloat(row[9]) || 0), // 房租 = 管理费(H列) + 总费用(J列)
                // 其他费用
                waterPressureFee: parseFloat(row[13]) || 0, // N列 - 公共照明监控二次水加压费
                internetFee: parseFloat(row[10]) || 0, // K列 - 网络费
                hasInternet: !isNaN(parseFloat(row[10])) && parseFloat(row[10]) > 0, // 有网络费则显示
                // 时间信息
                month: month,
                year: year,
                status: 'occupied' // 默认为已出租
            };
            
            // 计算总费用
            roomData.totalFee = roomData.baseRent + roomData.waterFee + roomData.electricFee + 
                              roomData.managementFee + roomData.waterPressureFee + 
                              (roomData.hasInternet ? roomData.internetFee : 0);
            
            parsedData.push(roomData);
        }
    });
    
    // 更新数据
    rentData = parsedData;
    saveRentData();
    updateUI();
    
    showSuccessMessage(`成功解析 ${parsedData.length} 个房间的水电表数据`);
}