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
  BiBuildingHouse, 
  BiLayer, 
  BiCalendar, 
  BiCalculator, 
  BiUserPlus, 
  BiCreditCard, 
  BiDollarCircle, 
  BiExpand, 
  BiCollapse, 
  BiShieldQuarter,
  BiPlusCircle,
  BiMessageSquareDetail,
  BiBell,
  BiImages,
  BiCog,
  BiHeart,
  BiTransferAlt
} from "react-icons/bi";
import { IoHomeOutline } from "react-icons/io5";
import { LuPackage } from "react-icons/lu";
import { RiBuilding2Line, RiTeamLine, RiAdvertisementLine } from "react-icons/ri";
import { MdOutlineDashboardCustomize, MdOutlineBrandingWatermark } from "react-icons/md";
import { FaGlobe, FaHandshake } from "react-icons/fa";
import { useSwitchRoleOnLeave } from "@/hooks/useSwitchRoleOnLeave";

export default function BuilderSidebar({ isMobile = false }) {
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
        { title: "Lead CRM", icon: BiMessageSquareDetail, url: "/builder/leads" },
        {
          title: "Developer Dashboard",
          icon: BiTachometer,
          url: "/builder/dashboard",
        },
        {
          title: "Developer Profile",
          icon: BiUserCircle,
          url: "/builder/profile",
        },
        {
          title: "KYC Compliance Vault",
          icon: BiShieldQuarter,
          url: "/builder/kyc",
        },
        {
          title: "RERA Verification",
          icon: BiShieldQuarter,
          url: "/become-builder",
        },
        {
          title: "Project Stories",
          icon: BiImages,
          url: "/builder/stories",
        },
        {
          title: "Brand Followers",
          icon: BiUserPlus,
          url: "/builder/followers",
        },
        {
          title: "Watermark Protection",
          icon: MdOutlineBrandingWatermark,
          url: "/builder/watermark",
        },
      ]
    },
    {
      title: "Projects & Developments",
      items: [
        {
          title: "Master Projects",
          icon: BiBuildingHouse,
          url: "/builder/projects",
        },
        {
          title: "Launch Project",
          icon: BiPlusCircle,
          url: "/builder/add-project",
        },
        {
          title: "Tower Stack Matrix",
          icon: MdOutlineDashboardCustomize,
          url: "/builder/matrix",
        },
        {
          title: "Unit Floor Plans",
          icon: BiLayer,
          url: "/builder/floor-plans",
        },
        {
          title: "Construction Milestones",
          icon: BiBuildingHouse,
          url: "/builder/timeline",
        },
        {
          title: "Developer Units",
          icon: IoHomeOutline,
          url: "/builder/properties",
        },
        {
          title: "Post Unit / Property",
          icon: BiPlusCircle,
          url: "/builder/add-property",
        },
        {
          title: "Advertisements",
          icon: RiAdvertisementLine,
          url: "/builder/advertisement",
        },
      ]
    },
    {
      title: "Sales & Leads",
      items: [
        {
          title: "Inbound Leads (15m SLA)",
          icon: BiMessageSquareDetail,
          url: "/builder/sla-leads",
        },
        {
          title: "Buyer Contact Unlocks",
          icon: BiCreditCard,
          url: "/builder/lead-access",
        },
        {
          title: "NRI Video Concierge",
          icon: FaGlobe,
          url: "/builder/nri-concierge",
        },
        {
          title: "Interested Direct Buyers",
          icon: BiHeart,
          url: "/builder/interested",
        },
        {
          title: "CLP Installment Plans",
          icon: BiCalculator,
          url: "/builder/clp",
        },
        {
          title: "Unit Cost Sheets & Quotes",
          icon: BiCalculator,
          url: "/builder/quotes",
        },
        {
          title: "Collections & Ledgers",
          icon: BiCreditCard,
          url: "/builder/collections",
        },
        {
          title: "Brokerage Payouts",
          icon: BiDollarCircle,
          url: "/builder/commissions",
        },
        {
          title: "Unit Bookings Desk",
          icon: BiCalendar,
          url: "/builder/bookings",
        },
      ]
    },
    {
      title: "Site Visits & Bookings",
      items: [
        {
          title: "Site Visit Gate Passes",
          icon: BiCalendar,
          url: "/builder/appointments",
        },
        {
          title: "Visit Availability Settings",
          icon: BiCog,
          url: "/builder/appointment-settings",
        },
      ]
    },
    {
      title: "Team & Distribution",
      items: [
        {
          title: "Sales Team Roster",
          icon: RiTeamLine,
          url: "/builder/team",
        },
        {
          title: "Channel Partner Fleet",
          icon: FaHandshake,
          url: "/builder/channel-partners",
        },
        {
          title: "CRM Webhooks & APIs",
          icon: BiTransferAlt,
          url: "/builder/webhooks",
        },
      ]
    },
    {
      title: "Communication",
      items: [
        {
          title: "Messages / Live Chat",
          icon: BiMessageSquareDetail,
          url: "/builder/chat",
        },
        {
          title: "Developer Notifications",
          icon: BiBell,
          url: "/builder/notifications",
        },
      ]
    },
    {
      title: "Billing & Subscriptions",
      items: [
        {
          title: "Builder Enterprise Plans",
          icon: LuPackage,
          url: "/builder/packages",
        },
        {
          title: "Developer Subscriptions",
          icon: BiCreditCard,
          url: "/builder/subscription",
        },
        {
          title: "Billing & Invoices",
          icon: BiDollarCircle,
          url: "/builder/transaction-history",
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
