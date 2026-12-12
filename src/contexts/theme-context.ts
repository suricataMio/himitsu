import * as React from "react";

/** 主题类型：亮色 | 暗色 */
export type Theme = "light" | "dark";

/** 主题上下文类型定义 */
interface ThemeContextType {
  /** 当前主题 */
  theme: Theme;
  /** 切换主题的方法 */
  toggleTheme: () => void;
}

// 创建主题上下文
export const ThemeContext = React.createContext<ThemeContextType | undefined>(undefined);


/**
 * 主题 Hook
 * 
 * 在组件中使用此 Hook 获取当前主题和切换方法
 * 必须在 ThemeProvider 内部使用
 * 
 * @returns 主题上下文对象 { theme, toggleTheme }
 * @throws 如果不在 ThemeProvider 内部使用则抛出错误
 * 
 * @example
 * const { theme, toggleTheme } = useTheme();
 */
export function useTheme() {
  const context = React.useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme 必须在 ThemeProvider 内部使用");
  }
  return context;
}
