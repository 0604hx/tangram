# 迷你七巧板

## ℹ️ 笔记

### 如何判断获胜

七巧板游戏中，判断获胜最成熟且用户体验最好的方案是**“吸附点匹配法”（Slot Snapping）**

1. 数据结构改造：分离“渲染数据”与“答案数据”
2. 判定逻辑的核心算法
    * <kbd>触发时机</kbd> 在用户松手（@touchend 或 @mouseup）时触发判定。
    * <kbd>难点处理</kbd> 七巧板中有两对图形是完全一样的（2个大三角，2个小三角）。用户如果把“大三角A”放到了“大三角B”的位置，也应该算对。
    * <kbd>算法步骤</kbd>
        * `定义容差（Threshold）`：允许用户放歪一点点（例如偏移 ±5px，角度 ±5度），如果在这个范围内，自动吸附过去。
        * `分组校验`：将用户当前摆放的板子和答案按类型分组（大三角组、小三角组、其他）。

```js
// 假设这是用户当前的操作状态（响应式数据）
// positions 数组由你的拖拽逻辑实时更新
const userPositions = ref([
  { id: 1, type: 'big_tri', x: 52, y: 48, rotation: 135 }, // 用户放的位置略有偏差
  { id: 2, type: 'big_tri', x: 200, y: 300, rotation: 0 }, // 还在外面的板子
  // ... 其他5块
]);

// 容差设置
const DISTANCE_THRESHOLD = 10; // 距离容差 10px
const ROTATION_THRESHOLD = 10; // 角度容差 10度

/**
 * 检查是否胜利
 * @param {Array} solution 关卡的标准答案数组
 */
function checkWin(solution) {
  // 1. 检查是否所有板子都已放入“吸附区”？
  // 这一步可选，如果你希望必须全部对齐才算赢
  
  // 2. 按类型对答案和用户板块进行分组
  const groups = ['big_tri', 'mid_tri', 'small_tri', 'square', 'para'];
  
  for (const type of groups) {
    // 获取该类型的所有正确答案位置
    const targetSlots = solution.filter(item => item.type === type);
    // 获取用户该类型的所有板块
    const userPieces = userPositions.value.filter(item => item.type === type);
    
    // 核心：检查这组用户板块，能否一一对应填满答案槽位
    // 比如：只要有任意一个用户的大三角，满足大三角答案槽位1，就算匹配
    const isGroupMatched = checkGroupMatch(targetSlots, userPieces);
    
    if (!isGroupMatched) {
      return false; // 只要有一组没匹配上，就没赢
    }
  }
  
  return true; // 所有组都匹配成功
}

/**
 * 检查某一组类型（如两个大三角）是否匹配
 */
function checkGroupMatch(targets, users) {
  // 简单逻辑：统计有多少个 target 被满足了
  let matchedCount = 0;
  
  // 记录已经被占用的用户板子，防止一块板子占两个坑
  const usedUserPieceIds = new Set();

  targets.forEach(target => {
    // 在还没被用的用户板子里，找一个距离和角度都符合的
    const match = users.find(u => {
      if (usedUserPieceIds.has(u.id)) return false;
      
      const dist = getDistance(target.x, target.y, u.x, u.y);
      const rotDiff = Math.abs(target.rotation - u.rotation) % 360;
      
      // 角度容差检查（要考虑 359度和1度是接近的）
      const isAngleOk = rotDiff < ROTATION_THRESHOLD || (360 - rotDiff) < ROTATION_THRESHOLD;
      
      // 距离容差检查
      const isPosOk = dist < DISTANCE_THRESHOLD;
      
      return isPosOk && isAngleOk;
    });

    if (match) {
      matchedCount++;
      usedUserPieceIds.add(match.id);
      
      // 【关键体验优化】如果匹配成功，强制修正用户板子坐标，产生“吸附”效果
      match.x = target.x;
      match.y = target.y;
      match.rotation = target.rotation; 
    }
  });

  return matchedCount === targets.length;
}

// 辅助函数：计算欧几里得距离
function getDistance(x1, y1, x2, y2) {
  return Math.sqrt(Math.pow(x1 - x2, 2) + Math.pow(y1 - y2, 2));
}
```