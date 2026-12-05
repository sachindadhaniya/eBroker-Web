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
  SidebarMenuButton,
  useSidebar
} from "@/components/ui/sidebar";
import { 
  BiTachometer, 
  BiUserCircle, 
  BiShieldQuarter, 
  BiUserPlus, 
  BiBuilding, 
  BiPieChartAlt, 
  BiTransfer, 
  BiMessageSquareDetail, 
  BiDollarCircle,
  BiCalculator, 
  BiCreditCard, 
  BiExpand, 
  BiCollapse,
  BiCalendar,
  BiImages,
  BiBuildingHouse,
  BiPlusCircle,
  BiCog,
  BiBell,
  BiHeart
} from "react-icons/bi";
import { IoHomeOutline } from "react-icons/io5";
import { LuPackage } from "react-icons/lu";
import { RiShieldUserLine, RiAdvertisementLine } from "react-icons/ri";
import { FaHandshake, FaGlobe } from "react-icons/fa";
import { MdOutlineBrandingWatermark } from "react-icons/md";
import { useSwitchRoleOnLeave } from "@/hooks/useSwitchRoleOnLeave";

export default function AgencySidebar({ isMobile = false }) {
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
        { title: "Lead CRM", icon: BiMessageSquareDetail, url: "/agency/leads" },
        {
          title: "Agency Dashboard",
          icon: BiTachometer,
          url: "/agency/dashboard",
        },
        {
          title: "Brokerage Profile",
          icon: BiUserCircle,
          url: "/agency/profile",
        },
        {
          title: "RERA Agency Verification",
          icon: BiShieldQuarter,
          url: "/become-agency",
        },
        {
          title: "Brokerage Stories",
          icon: BiImages,
          url: "/agency/stories",
        },
        {
          title: "Brokerage Followers",
          icon: BiUserPlus,
          url: "/agency/followers",
        },
        {
          title: "Watermark Protection",
          icon: MdOutlineBrandingWatermark,
          url: "/agency/watermark",
        },
      ]
    },
    {
      title: "Fleet Management",
      items: [
        {
          title: "Fleet Agents (Roster)",
          icon: RiShieldUserLine,
          url: "/agency/agents",
        },
        {
          title: "Invite Fleet Agent",
          icon: BiUserPlus,
          url: "/agency/invite",
        },
        {
          title: "Branch Offices",
          icon: BiBuilding,
          url: "/agency/branches",
        },
      ]
    },
    {
      title: "Inventory & Listings",
      items: [
        {
          title: "Fleet Properties",
          icon: IoHomeOutline,
          url: "/agency/properties",
        },
        {
          title: "Post Property",
          icon: BiPlusCircle,
          url: "/agency/add-property",
        },
        {
          title: "Agency Projects",
          icon: BiBuildingHouse,
          url: "/agency/projects",
        },
        {
          title: "Add Project",
          icon: BiPlusCircle,
          url: "/agency/add-project",
        },
        {
          title: "Pooled Listing Quota",
          icon: BiPieChartAlt,
          url: "/agency/quota",
        },
        {
          title: "Co-Broking MLS Exchange",
          icon: FaHandshake,
          url: "/agency/mls",
        },
        {
          title: "Advertisements",
          icon: RiAdvertisementLine,
          url: "/agency/advertisement",
        },
      ]
    },
    {
      title: "Leads & Monetization",
      items: [
        {
          title: "Inbound Leads (15m SLA)",
          icon: BiMessageSquareDetail,
          url: "/agency/sla-leads",
        },
        {
          title: "Buyer Contact Unlocks",
          icon: BiCreditCard,
          url: "/agency/lead-access",
        },
        {
          title: "NRI Video Concierge",
          icon: FaGlobe,
          url: "/agency/nri-concierge",
        },
        {
          title: "Interested Buyers",
          icon: BiHeart,
          url: "/agency/interested",
        },
        {
          title: "Shared Inquiries",
          icon: BiMessageSquareDetail,
          url: "/agency/leads",
        },
        {
          title: "Builder CP Empanelment",
          icon: FaHandshake,
          url: "/agency/channel-partners",
        },
        {
          title: "Commission Split Desk",
          icon: BiTransfer,
          url: "/agency/commissions",
        },
        {
          title: "Unit Cost Sheets & Quotes",
          icon: BiCalculator,
          url: "/agency/quotes",
        },
        {
          title: "Collections & Ledgers",
          icon: BiCreditCard,
          url: "/agency/collections",
        },
      ]
    },
    {
      title: "Appointments & Visits",
      items: [
        {
          title: "Client Bookings",
          icon: BiCalendar,
          url: "/agency/bookings",
        },
        {
          title: "Appointment Settings",
          icon: BiCog,
          url: "/agency/appointment-settings",
        },
      ]
    },
    {
      title: "Communication",
      items: [
        {
          title: "Messages / Live Chat",
          icon: BiMessageSquareDetail,
          url: "/agency/chat",
        },
        {
          title: "Agency Notifications",
          icon: BiBell,
          url: "/agency/notifications",
        },
      ]
    },
    {
      title: "Billing & Subscriptions",
      items: [
        {
          title: "Agency Enterprise Plans",
          icon: LuPackage,
          url: "/agency/packages",
        },
        {
          title: "Fleet Subscriptions",
          icon: BiCreditCard,
          url: "/agency/subscription",
        },
        {
          title: "Billing & Invoices",
          icon: BiDollarCircle,
          url: "/agency/transaction-history",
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
              <CustomLink href="/" className="w-40 flex-shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" onClick={handleBackToHome}>
                <ImageWithPlaceholder
                  src={settingData?.web_logo || logo}
                  alt="Square29 Logo"
                  className="h-10 w-full object-contain object-start"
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
                            ? "bg-primary text-primary-foreground shadow-sm font-semibold"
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

