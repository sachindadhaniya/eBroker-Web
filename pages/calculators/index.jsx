"use client";

import React, { useState } from "react";
import Layout from "@/components/layout/Layout";
import NewBreadcrumb from "@/components/breadcrumb/NewBreadCrumb";
import FinancialCalculatorsModal from "@/components/calculators/FinancialCalculatorsModal";
import CgdcrFsiCalculatorWidget from "@/components/calculators/CgdcrFsiCalculatorWidget";
import HomeLoanMarketplaceWidget from "@/components/calculators/HomeLoanMarketplaceWidget";
import MetaData from "@/components/meta/MetaData";
import { FaCalculator, FaPercent, FaMoneyBillWave } from "react-icons/fa";

export default function CalculatorsPage() {
  const [modalOpen, setModalOpen] = useState(true);
  const [activeTab, setActiveTab] = useState("emi");

  return (
    <Layout>
      <MetaData
        title="Financial Calculators — Home Loan EMI & Stamp Duty | Square29"
        description="Calculate Home Loan EMI, state-wise stamp duty, rental yields, and property affordability with precision."
      />
      <div className="container mx-auto px-4 pt-4">
        <NewBreadcrumb items={[{ label: "Home", href: "/" }, { label: "Financial Calculators", href: "/calculators" }]} />
      </div>

      <div className="container mx-auto px-4 py-12 max-w-5xl">
        <div className="text-center mb-8">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-wider mb-3">
            Financial Planning Suite
          </span>
          <h1 className="text-3xl md:text-4xl font-black text-gray-900 tracking-tight">
            Indian Real Estate Calculators
          </h1>
          <p className="text-sm text-gray-600 mt-2 max-w-xl mx-auto">
            Accurate EMI amortization schedules, state stamp duty rates (Gujarat & Maharashtra), and rental yield metrics.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div
            onClick={() => { setActiveTab("emi"); setModalOpen(true); }}
            className="cursor-pointer rounded-2xl border border-gray-200 bg-white p-6 shadow-sm hover:border-emerald-500 hover:shadow-md transition text-center"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 mb-4">
              <FaCalculator className="text-xl" />
            </div>
            <h3 className="font-bold text-base text-gray-900">Home Loan EMI</h3>
            <p className="text-xs text-gray-500 mt-1">Monthly breakdown with yearly principal & interest amortization.</p>
          </div>

          <div
            onClick={() => { setActiveTab("stamp_duty"); setModalOpen(true); }}
            className="cursor-pointer rounded-2xl border border-gray-200 bg-white p-6 shadow-sm hover:border-emerald-500 hover:shadow-md transition text-center"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 mb-4">
              <FaPercent className="text-xl" />
            </div>
            <h3 className="font-bold text-base text-gray-900">State Stamp Duty</h3>
            <p className="text-xs text-gray-500 mt-1">Calculate statutory registration charges & female buyer concessions.</p>
          </div>

          <div
            onClick={() => { setActiveTab("rental_yield"); setModalOpen(true); }}
            className="cursor-pointer rounded-2xl border border-gray-200 bg-white p-6 shadow-sm hover:border-emerald-500 hover:shadow-md transition text-center"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-purple-600 mb-4">
              <FaMoneyBillWave className="text-xl" />
            </div>
            <h3 className="font-bold text-base text-gray-900">Rental Yield & ROI</h3>
            <p className="text-xs text-gray-500 mt-1">Gross & net annual rental returns against property acquisition cost.</p>
          </div>
        </div>

        <FinancialCalculatorsModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          initialTab={activeTab}
          propertyPrice={7500000}
        />

        <div className="mt-10 space-y-8">
          <CgdcrFsiCalculatorWidget />
          <HomeLoanMarketplaceWidget propertyPrice={7500000} />
        </div>
      </div>
    </Layout>
  );
}
