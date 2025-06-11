-- 文章历史版本表
CREATE TABLE IF NOT EXISTS article_history (
  id INT PRIMARY KEY AUTO_INCREMENT,
  article_id INT NOT NULL,
  content MEDIUMTEXT NOT NULL,
  timestamp DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 用法：每次文章内容变更时自动插入一条历史记录。
-- 可根据需要扩展字段（如编辑人、标题、封面等）。
