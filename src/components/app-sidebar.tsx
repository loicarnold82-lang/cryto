"use client";

import React, { useEffect, useState } from "react";
import {
  MessageCircle,
  Settings,
  TrendingUp,
  AlignHorizontalDistributeCenter,
  History,
  ChevronRight,
  GalleryVerticalEnd,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useUserContext } from "@/context/AuthProvider";
import { COLLECTION_ID_MESSAGES, DATABASE_ID, databases } from "@/lib/appwrite/appWriteConfig";
import { Query } from "appwrite";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";

export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user } = useUserContext();
  const [count, setCount] = useState(0);

  const navigationItems = [
  
    {
      id: "/desk-chat",
      label: "Signals",
      icon: AlignHorizontalDistributeCenter,
      active: pathname.includes("/chart"),
    },
    {
      id: "/history",
      label: "History",
      icon: History,
      active: pathname.includes("/history"),
    },
    {
      id: "/chat",
      label: "Messages",
      icon: MessageCircle,
      active: pathname.includes("/chat"),
      hasNotification: true,
      notificationCount: count || 0,
    },
    {
      id: "/settings",
      label: "Settings",
      icon: Settings,
      active: pathname.includes("/settings"),
    },
  ];

  const getMessages = async () => {
    if (!user?.user_id) return;
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTION_ID_MESSAGES,
        [
          Query.equal("reciever_id", user.user_id),
          Query.orderDesc("$createdAt"),
          Query.limit(100),
        ]
      );
      setCount(response?.documents?.length || 0);
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  useEffect(() => {
    getMessages();
  }, [user?.user_id]);

  return (
    <Sidebar
      collapsible="icon"
      className="border-none bg-gradient-to-b from-slate-900 via-slate-900 to-slate-800 text-gray-200"
      {...props}
    >
      {/* HEADER */}
      <SidebarHeader className="border-b bg-gradient-to-b from-slate-900 via-slate-900 to-slate-800 border-gray-800 h-[49px] flex items-center justify-between px-4">
        <div className="text-center ">
                        <div className="flex items-center justify-center gap-3 mb-4">
                            {/* Logo */}
                            <div className="flex flex-col">
                                <div className="flex items-end gap-0.5 mb-1">
                                    <div className="w-2 h-4 bg-green-500 transform -skew-x-12"></div>
                                    <div className="w-2 h-6 bg-green-500 transform -skew-x-12"></div>
                                    <div className="w-2 h-8 bg-blue-900 transform -skew-x-12"></div>
                                </div>
                                <div className="w-8 h-1 bg-green-500"></div>
                            </div>

                            <div>
                                <h1 className="text-3xl font-bold text-white/90">OANDA</h1>
                                <p className="text-sm text-gray-600 tracking-wider">SMARTER TRADING</p>
                            </div>
                        </div>
                    </div>
      </SidebarHeader>

      {/* MAIN CONTENT */}
      <SidebarContent className="px-2 mt-4 py-4 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-800">
        <SidebarMenu className="flex flex-col gap-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            return (
              <SidebarMenuItem key={item.id}>
                <SidebarMenuButton
                  onClick={() => navigate(item.id)}
                  className={`relative flex items-center h-12 gap-3 rounded-md px-3 py-4 w-full transition-colors ${
                    item.active
                      ? "bg-blue-600/20 text-blue-400 hover:bg-blue-600/20"
                      : "hover:bg-blue-600/20 text-gray-400 hover:text-gray-200"
                  }`}
                >
                  <div className="relative">
                    <Icon
                      className={`w-8 h-5 ${
                        item.active ? "text-blue-400" : "text-gray-400"
                      }`}
                    />
                    {item.hasNotification && item.notificationCount > 0 && (
                      <div className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] rounded-full min-w-[16px] h-[16px] flex items-center justify-center px-1 border-2 border-slate-900">
                        {item.notificationCount}
                      </div>
                    )}
                  </div>
                  <span className="text-lg font-medium truncate">{item.label}</span>

                  {item.active && (
                    <ChevronRight className="ml-auto w-4 h-4 text-blue-400" />
                  )}
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarContent>

      {/* RAIL (Collapsed mode) */}
      <SidebarRail />
    </Sidebar>
  );
}
