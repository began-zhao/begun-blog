/**
 * 「古法编程」的导航数据。
 * 侧边栏来自旧 VuePress 站点的 sidebar 配置（已转成 src/data/legacy-sidebar.json，可以直接手改）：
 * 键是侧边栏作用的目录前缀，页面取最长匹配的那个。
 */
import sidebarData from '../data/legacy-sidebar.json';

export type NavItem =
  | { id: string; text?: string | null }
  | { href: string; text?: string | null }
  | { text: string; id?: string; collapsible?: boolean; children: NavItem[] };

export const SIDEBARS = sidebarData as Record<string, NavItem[]>;

export function isGroup(item: NavItem): item is Extract<NavItem, { children: NavItem[] }> {
  return 'children' in item;
}

/** 页面所属的侧边栏：按目录前缀最长匹配 */
export function sidebarFor(id: string): { key: string; items: NavItem[] } | null {
  let best: string | null = null;
  for (const key of Object.keys(SIDEBARS)) {
    if ((id === key || id.startsWith(key + '/')) && (!best || key.length > best.length)) best = key;
  }
  return best === null ? null : { key: best, items: SIDEBARS[best] };
}

/** 按侧边栏顺序展开成文章 id 列表，用于上一篇/下一篇 */
export function flattenIds(items: NavItem[]): string[] {
  const out: string[] = [];
  for (const it of items) {
    if (isGroup(it)) {
      if (it.id) out.push(it.id);
      out.push(...flattenIds(it.children));
    } else if ('id' in it) {
      out.push(it.id);
    }
  }
  return [...new Set(out)];
}

/** 侧边栏分组里是否包含某篇文章（用于默认展开当前分组） */
export function groupContains(item: NavItem, id: string): boolean {
  if (!isGroup(item)) return 'id' in item && item.id === id;
  return item.id === id || item.children.some((c) => groupContains(c, id));
}

/** 没有 README 的目录会自动生成目录页，标题取自旧侧边栏的分组名 */
export const DIR_TITLES: Record<string, string> = {
  about: '关于',
  'code/java': 'Java',
  'code/java/common': 'Java 核心',
  'code/java/common/basic': 'Java 基础',
  'code/java/common/collection': 'Java 容器',
  'code/java/common/concurrent': '并发编程',
  'code/java/common/jvm': 'JVM',
  'code/java/common/new-features': 'Java 新特性',
  'code/java/cs-basics': '计算机基础',
  'code/java/cs-basics/algorithms': '算法',
  'code/java/cs-basics/data-structure': '数据结构',
  'code/java/cs-basics/network': '计算机网络',
  'code/java/cs-basics/operating-system': '操作系统',
  'code/java/database': '数据库',
  'code/java/database/mysql': 'MySQL',
  'code/java/database/redis': 'Redis',
  'code/java/distributed-system': '分布式',
  'code/java/distributed-system/cache': '分布式缓存',
  'code/java/distributed-system/distributed-process-coordination': '分布式协调',
  'code/java/distributed-system/distributed-process-coordination/zookeeper': 'ZooKeeper',
  'code/java/distributed-system/rpc': 'RPC',
  'code/java/distributed-system/theorem&algorithm&protocol': '理论 & 算法 & 协议',
  'code/java/high-availability': '高可用',
  'code/java/high-performance': '高性能',
  'code/java/high-performance/message-queue': '消息队列',
  'code/java/high-quality-technical-articles/advanced-programmer': '程序员进阶',
  'code/java/high-quality-technical-articles/interview': '面试',
  'code/java/high-quality-technical-articles/personal-experience': '个人经历',
  'code/java/high-quality-technical-articles/programmer': '程序员',
  'code/java/high-quality-technical-articles/work': '工作',
  'code/java/system-design': '系统设计',
  'code/java/system-design/basic': '系统设计基础',
  'code/java/system-design/framework': '常用框架',
  'code/java/system-design/framework/mybatis': 'MyBatis',
  'code/java/system-design/framework/spring': 'Spring',
  'code/java/system-design/framework/springcloud': 'Spring Cloud',
  'code/java/system-design/schedule': '任务调度',
  'code/java/system-design/security': '安全',
  'code/java/tools/docker': 'Docker',
  'code/java/tools/git': 'Git',
};

/** 所有至少包含一篇文章的目录 */
export function allDirs(ids: string[]): string[] {
  const dirs = new Set<string>();
  for (const id of ids) {
    const parts = id.split('/');
    for (let i = 1; i < parts.length; i++) dirs.add(parts.slice(0, i).join('/'));
  }
  return [...dirs].sort();
}
