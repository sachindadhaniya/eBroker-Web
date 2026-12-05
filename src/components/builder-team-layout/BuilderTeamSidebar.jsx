"use client";
import React from "react";
import { useRouter } from "next/router";
import { useSelector, useDispatch } from "react-redux";
import CustomLink from "../context/CustomLink";
import ImageWithPlaceholder from "../image-with-placeholder/ImageWithPlaceholder";
import { useTranslation } from "../context/TranslationContext";
import {
  SidebarHeader,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  useSidebar
} from "@/components/ui/sidebar";
import { 
  BiTachometer, 
  BiUserCircle, 
  BiBuildingHouse, 
  BiLayer, 
  BiCalendar, 
  BiExpand, 
  BiCollapse, 
  BiMessageSquareDetail, 
  BiBell, 
  BiCheckCircle,
  BiCalculator,
  BiCreditCard,
  BiDollarCircle,
  BiPhoneCall
} from "react-icons/bi";
import { RiQrScan2Line, RiStackLine } from "react-icons/ri";
import { FaHandshake } from "react-icons/fa";
import { MdOutlineDashboardCustomize } from "react-icons/md";
import { useSwitchRoleOnLeave } from "@/hooks/useSwitchRoleOnLeave";

export default function BuilderTeamSidebar({ isMobile = false }) {
  const router = useRouter();
  const pathname = router?.asPath || "";
  const dispatch = useDispatch();
  const settingData = useSelector((state) => state.WebSetting?.data);
  const logo = settingData?.web_footer_logo;
  const t = useTranslation();
  const switchToUserOnLeave = useSwitchRoleOnLeave("user");

  const { state: sidebarState, isMobile: sidebarIsMobile, toggleSidebar } = useSidebar();

  const sidebarSections = [
    {
      title: "Main",
      items: [
        {
          title: "Team Dashboard",
          icon: BiTachometer,
          url: "/builder-team/dashboard",
        },
        {
          title: "Executive Profile",
          icon: BiUserCircle,
          url: "/builder-team/profile",
        },
        {
          title: "Gate QR Scanner",
          icon: RiQrScan2Line,
          url: "/builder-team/scanner",
        },
      ]
    },
    {
      title: "Site Inventory & Stack",
      items: [
        {
          title: "Tower Stack Matrix",
          icon: MdOutlineDashboardCustomize,
          url: "/builder-team/matrix",
        },
        {
          title: "Spot Unit Holds (60m)",
          icon: RiStackLine,
          url: "/builder-team/spot-holds",
        },
        {
          title: "Floor Plans & Specs",
          icon: BiLayer,
          url: "/builder-team/floor-plans",
        },
        {
          title: "Assigned Projects",
          icon: BiBuildingHouse,
          url: "/builder-team/projects",
        },
      ]
    },
    {
      title: "Site Visits & Security",
      items: [
        {
          title: "Today's Visit Queue",
          icon: BiCalendar,
          url: "/builder-team/visits",
        },
        {
          title: "Gate-Pass Check-In",
          icon: BiCheckCircle,
          url: "/builder-team/checkin",
        },
        {
          title: "Client Bookings Desk",
          icon: BiCalendar,
          url: "/builder-team/bookings",
        },
        {
          title: "Unit Cost Sheets & Quotes",
          icon: BiCalculator,
          url: "/builder-team/quotes",
        },
        {
          title: "Collections & Ledgers",
          icon: BiCreditCard,
          url: "/builder-team/collections",
        },
        {
          title: "Broker Commissions",
          icon: BiDollarCircle,
          url: "/builder-team/commissions",
        },
      ]
    },
    {
      title: "Lead CRM & Sales",
      items: [
        {
          title: "Assigned Buyer Leads",
          icon: BiPhoneCall,
          url: "/builder-team/leads",
        },
        {
          title: "Follow-up Reminders",
          icon: BiMessageSquareDetail,
          url: "/builder-team/followups",
        },
        {
          title: "Channel Partner Walk-ins",
          icon: FaHandshake,
          url: "/builder-team/broker-walkins",
        },
      ]
    },
    {
      title: "Communication",
      items: [
        {
          title: "Site Sales Chat",
          icon: BiMessageSquareDetail,
          url: "/builder-team/chat",
        },
        {
          title: "Team Notifications",
          icon: BiBell,
          url: "/builder-team/notifications",
        },
      ]
    }
  ];

  const handleBackToHome = () => {
    switchToUserOnLeave();
  };

  return (
    <>
      <SidebarHeader className="relative border-b border-border bg-card">
        <div className={`flex items-center justify-between transition-all duration-300 ${sidebarState === "collapsed" ? "px-2 py-4" : "px-5 py-4"}`}>
          {sidebarState === "expanded" && (
            <div className="flex items-center justify-between w-full">
              <CustomLink href="/" className="w-40 flex-shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg" onClick={handleBackToHome}>
                <ImageWithPlaceholder
                  src={settingData?.web_logo || logo}
                  alt="Square29 Logo"
                  className="h-10 w-full object-contain object-left rtl:object-right"
                  loading="lazy"
                />
              </CustomLink>
              {!sidebarIsMobile && (
                <button
                  onClick={toggleSidebar}
                  className="w-7 h-7 rounded-full flex items-center justify-center text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label="Collapse Sidebar"
                >
                  <BiCollapse className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
              )}
            </div>
          )}

          {sidebarState === "collapsed" && !sidebarIsMobile && (
            <button
              onClick={toggleSidebar}
              className="w-8 h-8 rounded-full flex items-center justify-center text-primary bg-primary/10 hover:bg-primary/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="Expand Sidebar"
            >
              <BiExpand className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          )}

          {sidebarIsMobile && (
            <button
              onClick={toggleSidebar}
              className="w-8 h-8 rounded-full flex items-center justify-center text-muted-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="Close Sidebar Menu"
            >
              <BiCollapse className="h-5 w-5 shrink-0" aria-hidden="true" />
            </button>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className="px-3 py-4 space-y-4 overflow-y-auto bg-card">
        {sidebarSections.map((section, idx) => (
          <SidebarGroup key={idx} className="p-0">
            {sidebarState === "expanded" && (
              <SidebarGroupLabel className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground px-3 mb-1.5 mt-2">
                {section.title}
              </SidebarGroupLabel>
            )}
            <SidebarGroupContent>
              <SidebarMenu className="space-y-1">
                {section.items.map((item, itemIdx) => {
                  const Icon = item.icon;
                  const cleanPath = (pathname || "").split('?')[0].replace(/\/+$/, "") || "/";
                  const cleanItemUrl = (item.url || "").split('?')[0].replace(/\/+$/, "") || "/";
                  const isActive = cleanPath === cleanItemUrl;
                  return (
                    <SidebarMenuItem key={itemIdx}>
                      <CustomLink
                        href={item.url}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13.5px] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                          isActive
                            ? "vuexy-menu-active"
                            : "text-foreground hover:bg-primary/10 hover:text-primary font-medium"
                        }`}
                      >
                        <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-primary-foreground" : "text-muted-foreground"}`} />
                        {sidebarState === "expanded" && (
                          <span className="truncate">{item.title}</span>
                        )}
                      </CustomLink>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
    </>
  );
}

