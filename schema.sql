-- Users
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'staff', -- admin | manager | staff
  created_at TEXT DEFAULT (datetime('now'))
);

-- Customers
CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  company TEXT,
  address TEXT,
  status TEXT DEFAULT 'prospect', -- prospect | active | inactive | lost
  notes TEXT DEFAULT '',
  assigned_to INTEGER REFERENCES users(id),
  created_by INTEGER REFERENCES users(id),
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

-- Contact records
CREATE TABLE IF NOT EXISTS contacts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  created_by INTEGER NOT NULL REFERENCES users(id),
  type TEXT NOT NULL, -- call | email | meeting | note
  content TEXT NOT NULL,
  contacted_at TEXT DEFAULT (date('now')),
  created_at TEXT DEFAULT (datetime('now'))
);

-- Opportunities
CREATE TABLE IF NOT EXISTS opportunities (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  created_by INTEGER NOT NULL REFERENCES users(id),
  title TEXT NOT NULL,
  amount REAL DEFAULT 0,
  notes TEXT DEFAULT '',
  status TEXT DEFAULT 'new', -- new | negotiating | won | lost
  expected_close TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

-- Tasks
CREATE TABLE IF NOT EXISTS tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_id INTEGER REFERENCES customers(id) ON DELETE CASCADE,
  created_by INTEGER NOT NULL REFERENCES users(id),
  assigned_to INTEGER REFERENCES users(id),
  title TEXT NOT NULL,
  notes TEXT DEFAULT '',
  due_date TEXT,
  status TEXT DEFAULT 'pending', -- pending | done
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

-- Seed users
-- NOTE: Replace 'changeme' with real passwords before executing
INSERT OR IGNORE INTO users (name, email, password, role) VALUES
  ('系統管理員', 'admin@crm.com', 'changeme', 'admin'),
  ('王經理', 'manager@crm.com', 'changeme', 'manager'),
  ('李業務', 'staff1@crm.com', 'changeme', 'staff'),
  ('陳業務', 'staff2@crm.com', 'changeme', 'staff');

-- Seed 50 customers
INSERT OR IGNORE INTO customers (name, email, phone, company, address, status, assigned_to, created_by) VALUES
  ('張偉明', 'chang.wei@example.com', '0912-345-001', '台灣科技股份有限公司', '台北市信義區信義路100號', 'active', 3, 3),
  ('林美玲', 'lin.mei@example.com', '0923-456-002', '美玲貿易有限公司', '台北市大安區忠孝東路200號', 'active', 3, 3),
  ('陳建國', 'chen.jian@example.com', '0934-567-003', '建國工業股份有限公司', '新北市板橋區文化路300號', 'active', 4, 4),
  ('黃淑惠', 'huang.shu@example.com', '0945-678-004', '淑惠餐飲集團', '台中市西屯區台灣大道400號', 'active', 4, 4),
  ('吳志豪', 'wu.zhi@example.com', '0956-789-005', '志豪物流有限公司', '高雄市前鎮區中山路500號', 'active', 3, 3),
  ('李雅婷', 'li.ya@example.com', '0967-890-006', '雅婷服飾股份有限公司', '台北市松山區南京東路600號', 'active', 3, 3),
  ('王大明', 'wang.da@example.com', '0978-901-007', '大明建設股份有限公司', '新竹市東區光復路700號', 'inactive', 4, 4),
  ('劉靜宜', 'liu.jing@example.com', '0989-012-008', '靜宜醫療器材有限公司', '台南市東區東門路800號', 'active', 4, 4),
  ('蔡文彬', 'tsai.wen@example.com', '0912-123-009', '文彬資訊科技股份有限公司', '桃園市桃園區中正路900號', 'active', 3, 3),
  ('謝美華', 'hsieh.mei@example.com', '0923-234-010', '美華生技股份有限公司', '台北市中山區民生東路1000號', 'active', 3, 3),
  ('鄭志明', 'cheng.zhi@example.com', '0934-345-011', '志明汽車有限公司', '新北市中和區中正路110號', 'active', 4, 4),
  ('許淑芬', 'hsu.shu@example.com', '0945-456-012', '淑芬美容集團', '台中市北區健行路120號', 'inactive', 4, 4),
  ('林建志', 'lin.jian@example.com', '0956-567-013', '建志營造股份有限公司', '高雄市三民區九如路130號', 'active', 3, 3),
  ('楊麗華', 'yang.li@example.com', '0967-678-014', '麗華食品有限公司', '台北市士林區天母路140號', 'active', 3, 3),
  ('周國華', 'chou.guo@example.com', '0978-789-015', '國華印刷股份有限公司', '新北市永和區永和路150號', 'active', 4, 4),
  ('廖雅雯', 'liao.ya@example.com', '0989-890-016', '雅雯設計有限公司', '台南市北區公園路160號', 'active', 4, 4),
  ('施志遠', 'shih.zhi@example.com', '0912-901-017', '志遠電子股份有限公司', '新竹市北區北大路170號', 'active', 3, 3),
  ('江淑娟', 'chiang.shu@example.com', '0923-012-018', '淑娟文教有限公司', '桃園市中壢區中山路180號', 'inactive', 3, 3),
  ('傅建民', 'fu.jian@example.com', '0934-123-019', '建民機械股份有限公司', '台北市內湖區內湖路190號', 'active', 4, 4),
  ('葉美珍', 'yeh.mei@example.com', '0945-234-020', '美珍手工藝品有限公司', '台中市東區進德路200號', 'active', 4, 4),
  ('馬志強', 'ma.zhi@example.com', '0956-345-021', '志強鋼鐵股份有限公司', '高雄市楠梓區楠陽路210號', 'active', 3, 3),
  ('朱惠美', 'chu.hui@example.com', '0967-456-022', '惠美紡織有限公司', '台北市萬華區西藏路220號', 'active', 3, 3),
  ('康建宏', 'kang.jian@example.com', '0978-567-023', '建宏化工股份有限公司', '新北市三重區重新路230號', 'inactive', 4, 4),
  ('方淑玲', 'fang.shu@example.com', '0989-678-024', '淑玲旅遊有限公司', '台南市南區金華路240號', 'active', 4, 4),
  ('石志仁', 'shih.ren@example.com', '0912-789-025', '志仁農業股份有限公司', '嘉義市東區博愛路250號', 'active', 3, 3),
  ('魏雅慧', 'wei.ya@example.com', '0923-890-026', '雅慧珠寶有限公司', '台北市大同區迪化街260號', 'prospect', 3, 3),
  ('潘建良', 'pan.jian@example.com', '0934-901-027', '建良鞋業股份有限公司', '桃園市龜山區文化路270號', 'active', 4, 4),
  ('彭美蓉', 'peng.mei@example.com', '0945-012-028', '美蓉烘焙有限公司', '台中市南屯區精武路280號', 'inactive', 4, 4),
  ('鍾志偉', 'chung.zhi@example.com', '0956-123-029', '志偉資訊股份有限公司', '高雄市苓雅區中正路290號', 'active', 3, 3),
  ('徐雅萍', 'hsu.ya@example.com', '0967-234-030', '雅萍廣告有限公司', '台北市中正區重慶南路300號', 'prospect', 3, 3),
  ('邱建中', 'chiu.jian@example.com', '0978-345-031', '建中電機股份有限公司', '新北市新莊區化成路310號', 'active', 4, 4),
  ('羅淑華', 'lo.shu@example.com', '0989-456-032', '淑華醫院管理顧問', '台南市安平區建平路320號', 'active', 4, 4),
  ('蘇志宏', 'su.zhi@example.com', '0912-567-033', '志宏包裝股份有限公司', '苗栗縣竹南鎮和平街330號', 'inactive', 3, 3),
  ('盧雅琪', 'lu.ya@example.com', '0923-678-034', '雅琪連鎖餐廳', '台北市北投區中央南路340號', 'active', 3, 3),
  ('柯建夫', 'ko.jian@example.com', '0934-789-035', '建夫汽車零件有限公司', '彰化縣彰化市中山路350號', 'active', 4, 4),
  ('阮美珠', 'ruan.mei@example.com', '0945-890-036', '美珠進出口有限公司', '台中市烏日區環中路360號', 'prospect', 4, 4),
  ('莊志宇', 'chuang.zhi@example.com', '0956-901-037', '志宇科技股份有限公司', '高雄市仁武區八德路370號', 'active', 3, 3),
  ('孫雅文', 'sun.ya@example.com', '0967-012-038', '雅文出版社', '台北市文山區羅斯福路380號', 'inactive', 3, 3),
  ('洪建華', 'hung.jian@example.com', '0978-123-039', '建華不動產股份有限公司', '新北市土城區中央路390號', 'active', 4, 4),
  ('曾淑貞', 'tseng.shu@example.com', '0989-234-040', '淑貞美容SPA', '台南市永康區中正路400號', 'active', 4, 4),
  ('余志成', 'yu.zhi@example.com', '0912-345-041', '志成運輸股份有限公司', '屏東縣屏東市中山路410號', 'prospect', 3, 3),
  ('崔雅芳', 'tsui.ya@example.com', '0923-456-042', '雅芳化妝品有限公司', '台北市南港區研究院路420號', 'active', 3, 3),
  ('侯建平', 'hou.jian@example.com', '0934-567-043', '建平木業股份有限公司', '南投縣南投市中興路430號', 'inactive', 4, 4),
  ('龔淑英', 'kung.shu@example.com', '0945-678-044', '淑英有機農場', '花蓮縣花蓮市中山路440號', 'active', 4, 4),
  ('賴志勇', 'lai.zhi@example.com', '0956-789-045', '志勇冷凍食品股份有限公司', '台中市豐原區中正路450號', 'active', 3, 3),
  ('溫雅惠', 'wen.ya@example.com', '0967-890-046', '雅惠室內設計有限公司', '高雄市岡山區岡山路460號', 'prospect', 3, 3),
  ('卓建宇', 'cho.jian@example.com', '0978-901-047', '建宇光電股份有限公司', '新竹縣竹北市光明路470號', 'active', 4, 4),
  ('封淑芳', 'feng.shu@example.com', '0989-012-048', '淑芳禮品有限公司', '台北市中山區長安東路480號', 'inactive', 4, 4),
  ('童志明', 'tung.zhi@example.com', '0912-123-049', '志明紡織股份有限公司', '彰化縣鹿港鎮中山路490號', 'active', 3, 3),
  ('甘雅婷', 'kan.ya@example.com', '0923-234-050', '雅婷連鎖藥局', '台南市新營區中正路500號', 'lost', 3, 3);

-- Seed contact records
INSERT OR IGNORE INTO contacts (customer_id, created_by, type, content, contacted_at) VALUES
  (1, 3, 'call', '初次聯繫，對方有興趣了解我們的產品，約下週再電話跟進', date('now', '-10 days')),
  (1, 3, 'meeting', '面談一小時，說明產品功能，客戶反應正面，需要報價', date('now', '-5 days')),
  (1, 3, 'email', '寄送報價單，等待回覆', date('now', '-2 days')),
  (2, 3, 'call', '電話詢問合作方案，表示近期有採購需求', date('now', '-8 days')),
  (2, 3, 'note', '客戶希望能有客製化方案，需與主管討論', date('now', '-4 days')),
  (2, 3, 'email', '回覆客製化方案草稿，等待確認', date('now', '-1 days')),
  (3, 4, 'meeting', '拜訪工廠，了解生產需求，規模較大', date('now', '-15 days')),
  (3, 4, 'call', '確認需求細節，數量約500組', date('now', '-7 days')),
  (3, 4, 'email', '報價已送出，等待採購部門審核', date('now', '-3 days')),
  (4, 4, 'call', '客戶來電詢問交期，已回覆', date('now', '-6 days')),
  (4, 4, 'note', '需注意此客戶要求品質認證文件', date('now', '-4 days')),
  (4, 4, 'meeting', '會議確認訂單細節，即將簽約', date('now', '-1 days')),
  (5, 3, 'call', '初次接觸，對方物流需求量大', date('now', '-20 days')),
  (5, 3, 'email', '寄送公司簡介與服務項目', date('now', '-14 days')),
  (5, 3, 'meeting', '南下拜訪，洽談長期合作', date('now', '-5 days'));

-- Seed opportunities
INSERT OR IGNORE INTO opportunities (customer_id, created_by, title, amount, status, expected_close) VALUES
  (1, 3, '台灣科技年度軟體授權', 280000, 'negotiating', date('now', '+30 days')),
  (2, 3, '美玲貿易客製化系統', 150000, 'new', date('now', '+45 days')),
  (3, 4, '建國工業設備採購案', 520000, 'negotiating', date('now', '+20 days')),
  (4, 4, '淑惠餐飲POS系統', 95000, 'won', date('now', '-5 days')),
  (5, 3, '志豪物流管理平台', 380000, 'new', date('now', '+60 days')),
  (6, 3, '雅婷服飾庫存系統', 120000, 'negotiating', date('now', '+25 days')),
  (7, 4, '大明建設工程管理', 680000, 'lost', date('now', '-15 days')),
  (8, 4, '靜宜醫療設備維護', 210000, 'won', date('now', '-10 days')),
  (9, 3, '文彬資訊系統整合', 450000, 'negotiating', date('now', '+35 days')),
  (10, 3, '美華生技研發工具', 320000, 'new', date('now', '+50 days'));

-- Seed tasks
INSERT OR IGNORE INTO tasks (customer_id, created_by, assigned_to, title, due_date, status) VALUES
  (1, 3, 3, '準備產品展示簡報', date('now', '+3 days'), 'pending'),
  (2, 3, 3, '聯繫客戶確認需求細節', date('now', '+1 days'), 'pending'),
  (3, 4, 4, '安排工廠參觀', date('now', '+5 days'), 'pending'),
  (4, 4, 4, '準備合約草稿', date('now', '+2 days'), 'done'),
  (5, 3, 3, '寄送服務提案書', date('now', '+4 days'), 'pending'),
  (6, 3, 3, '跟進報價回覆', date('now', '+2 days'), 'pending'),
  (8, 4, 4, '簽約後設備安裝確認', date('now', '+7 days'), 'pending'),
  (9, 3, 3, '與技術團隊開會討論', date('now', '+6 days'), 'pending'),
  (10, 3, 3, '寄送公司資料', date('now', '+3 days'), 'done'),
  (1, 2, 3, '月底前完成報價審核', date('now', '+8 days'), 'pending');
