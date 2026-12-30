"use client";

/*
  "use client" 表示这个组件在浏览器里运行（客户端组件）。
  原因：用到了 useState（保存菜单是否打开）、usePathname（读取当前网址），
  以及 useLanguage（读取当前语言）—— 这些都只能在浏览器里工作。

  样式全部走 Design System：容器用 container-page，字号用 text-* 令牌，
  小标签统一用 tracking-label，不再散写 tracking-[0.18em]。
*/

import { MotionSwitch } from "./Passage";
import Brand from "./Brand";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import LanguageSwitcher from "../ui/LanguageSwitcher";
import { useLanguage } from "../providers/LanguageProvider";

import Lookup from "./Lookup";
import type { LookupPayload } from "@/lib/data/lookup";

export default function Navbar({lookup}: {lookup: LookupPayload}) {
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname(); // 当前页面路径，例如 /global
  const [isMenuOpen, setIsMenuOpen] = useState(false); // false = 手机菜单关闭
  const { dict } = useLanguage();

  /*
    导航文字从「当前语言的字典」里取。
    dict.nav.home 在英文下是 "Home"，中文下是 "首页"。
    所以切语言时，导航、页面、Footer 会一起变，不会只变一半。
  */
  const navLinks = [
    { href: "/", label: dict.nav.home },
    { href: "/global", label: dict.nav.global },
    { href: "/supply-chain", label: dict.nav.supplyChain },
    { href: "/companies", label: dict.nav.companies },
    { href: "/tools", label: dict.nav.tools },
    { href: "/analytics", label: dict.analytics.title },
  ];

  // 判断某个导航项是不是当前页面：首页要精确匹配，其他页面用前缀匹配
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header onKeyDown={(event) => {
      if (event.key === "Escape" && isMenuOpen) {
        event.preventDefault();
        setIsMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    }} className="@container sticky top-0 z-50 border-b border-line bg-white">
      {/* sticky 导航自己不算「区块」，所以这里用 container-page 而不是 Section */}
      <nav className="container-page flex min-h-16 flex-wrap items-center justify-between gap-x-4 gap-y-3 py-3">
        {/* 品牌标志：品牌名不翻译，任何语言下都显示 JSTNEX */}
        <Link
          href="/"
          onClick={() => setIsMenuOpen(false)}
          className="text-h3 font-bold tracking-[0.25em] text-ink"
        >
          <Brand />
        </Link>

        {/* 右侧一组：桌面导航 + 语言切换 + 手机汉堡按钮 */}
        <div className="flex items-center gap-6">
          {/* 桌面端导航：md 以下隐藏（手机上不显示） */}
          <ul className="hidden items-center gap-8 @min-[57rem]:flex">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  className={`font-medium tracking-label text-small uppercase transition-colors ${
                    isActive(link.href)
                      ? "text-deep"
                      : "text-mist hover:text-deep"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          {/* 语言切换：桌面和手机都显示 */}
          <Lookup data={lookup} closeMenu={() => setIsMenuOpen(false)} />
          <LanguageSwitcher />
          <MotionSwitch />

          {/* 手机端汉堡按钮：md 以上隐藏 */}
          <button
            ref={menuButtonRef}
            aria-controls="mobile-navigation"
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={dict.nav.openMenu}
            aria-expanded={isMenuOpen}
            className="flex h-9 w-9 flex-col items-center justify-center gap-1.5 @min-[57rem]:hidden"
          >
            <span
              className={`h-px w-5 bg-ink transition-transform ${
                isMenuOpen ? "translate-y-[3.5px] rotate-45" : ""
              }`}
            />
            <span
              className={`h-px w-5 bg-ink transition-opacity ${
                isMenuOpen ? "opacity-0" : ""
              }`}
            />
            <span
              className={`h-px w-5 bg-ink transition-transform ${
                isMenuOpen ? "-translate-y-[3.5px] -rotate-45" : ""
              }`}
            />
          </button>
        </div>
      </nav>

      {/* 手机端展开的菜单：isMenuOpen 为 true 时才渲染 */}
      {
        <ul id="mobile-navigation" hidden={!isMenuOpen} className="border-t border-line bg-white px-6 py-4 @min-[57rem]:hidden">
          {navLinks.map((link) => (
            <li key={link.href} className="border-b border-line last:border-0">
              <Link
                href={link.href}
                  aria-current={isActive(link.href) ? "page" : undefined}
                onClick={() => setIsMenuOpen(false)} // 点完链接自动收起菜单
                className={`block py-3 font-medium tracking-label text-small uppercase ${
                  isActive(link.href) ? "text-deep" : "text-mist"
                }`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      }
    </header>
  );
}
