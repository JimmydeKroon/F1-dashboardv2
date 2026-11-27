"use client";

import {
  Radio,
  ListOrdered,
  Trophy,
  User,
  Users,
  Home,
  Newspaper,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { ThemeSwitcher } from "./ThemeSwitcher";

import logo from "@/public/img/f1logo.png";
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

// Menu items.
const submenu1 = [
  {
    title: "Home",
    url: "/",
    icon: Home,
  },
  {
    title: "Drivers",
    url: "/drivers",
    icon: User,
  },
  {
    title: "Teams",
    url: "/teams",
    icon: Users,
  },
  {
    title: "News",
    url: "/news",
    icon: Newspaper,
  },
];

const submenu2 = [
  {
    title: "Drivers",
    url: "/standings/drivers",
    icon: Trophy,
  },
  {
    title: "Constructors",
    url: "/standings/constructors",
    icon: ListOrdered,
  },
];

const submenu3 = [
  {
    title: "Live session",
    url: "#",
    icon: Radio,
  },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <Link href={"/"}>
              <Image
                alt="The formula 1 logo"
                className="m-auto"
                height={150}
                src={logo}
                width={150}
                //   placeholder="blur" // Optional blur-up while loading
              />
            </Link>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Info</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {submenu1.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    className={pathname === item.url ? "text-brand-main" : ""}
                  >
                    <Link href={item.url}>
                      <item.icon className="w-6 h-6" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Championship standings</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {submenu2.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    className={pathname === item.url ? "text-brand-main" : ""}
                  >
                    <Link href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Live</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {submenu3.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <Link href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <ThemeSwitcher />
      </SidebarContent>
    </Sidebar>
  );
}
