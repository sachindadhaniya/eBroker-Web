"use client";

import React, { useState, useMemo } from "react";
import { formatCurrency as formatLocaleCurrency } from "@/utils/formatCurrency";
import { motion, AnimatePresence } from "framer-motion";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/components/context/TranslationContext";
import { useStatesList } from "@/hooks/useStatesList";
import { AiOutlineClose } from "react-icons/ai";
import { FaCalculator, FaPercent, FaMoneyBillWave, FaBalanceScale, FaHome } from "react-icons/fa";

/**
 * Enterprise 99acres/MagicBricks-style Interactive Financial Calculators Suite
 * (EMI with Amortization, State Stamp Duty, Rental Yield, and Affordability)
 */
const FinancialCalculatorsModal = ({ isOpen, onClose, initialTab = "emi", propertyPrice = "" }) => {
    const t = useTranslation();
    const [activeTab, setActiveTab] = useState(initialTab);
    const { states: registryStates, loading: statesLoading, error: statesError } = useStatesList("registry", isOpen);

    // --- 1. EMI State ---
    const [loanAmount, setLoanAmount] = useState(propertyPrice ? Math.round(Number(propertyPrice) * 0.8) : "");
    const [interestRate, setInterestRate] = useState("");
    const [tenureYears, setTenureYears] = useState("");
    const [showAmortization, setShowAmortization] = useState(false);

    // Calculate EMI live
    const emiResults = useMemo(() => {
        const p = Number(loanAmount) || 0;
        const r = (Number(interestRate) || 0) / 12 / 100;
        const n = (Number(tenureYears) || 0) * 12;

        if (p <= 0 || r <= 0 || n <= 0) {
            return { emi: 0, totalPayment: 0, totalInterest: 0, principalPct: 100, interestPct: 0, schedule: [] };
        }

        const pow = Math.pow(1 + r, n);
        const emi = (p * r * pow) / (pow - 1);
        const totalPayment = emi * n;
        const totalInterest = totalPayment - p;

        // Yearly amortization
        let balance = p;
        const schedule = [];
        let yPrincipal = 0;
        let yInterest = 0;

        for (let m = 1; m <= n; m++) {
            const intPart = balance * r;
            const princPart = Math.min(balance, emi - intPart);
            balance -= princPart;
            yPrincipal += princPart;
            yInterest += intPart;

            if (m % 12 === 0 || m === n) {
                schedule.push({
                    year: Math.ceil(m / 12),
                    principal: Math.round(yPrincipal),
                    interest: Math.round(yInterest),
                    total: Math.round(yPrincipal + yInterest),
                    balance: Math.max(0, Math.round(balance)),
                });
                yPrincipal = 0;
                yInterest = 0;
            }
        }

        return {
            emi: Math.round(emi),
            totalPayment: Math.round(totalPayment),
            totalInterest: Math.round(totalInterest),
            principalPct: Math.round((p / totalPayment) * 100),
            interestPct: Math.round((totalInterest / totalPayment) * 100),
            schedule,
        };
    }, [loanAmount, interestRate, tenureYears]);

    // --- 2. Stamp Duty State ---
    const [stampPropertyValue, setStampPropertyValue] = useState(propertyPrice);
    const [selectedState, setSelectedState] = useState("");
    const [buyerGender, setBuyerGender] = useState("MALE");

    const stampDutyResults = useMemo(() => {
        const val = Number(stampPropertyValue) || 0;
        const meta = registryStates.find(
            (s) => s.name.toLowerCase() === String(selectedState || "").toLowerCase()
        );

        if (!meta || val <= 0) {
            return {
                rate: 0,
                regRate: 0,
                cessRate: 0,
                stampDuty: 0,
                regCharges: 0,
                cess: 0,
                totalGovt: 0,
                totalCost: Math.round(val),
            };
        }

        const maleRate = Number(meta.stamp_duty_male_pct ?? meta.stamp_duty_general ?? 0);
        const femaleRate = Number(meta.stamp_duty_female_pct ?? meta.stamp_duty_general ?? 0);
        const rate =
            buyerGender === "FEMALE"
                ? femaleRate
                : buyerGender === "JOINT"
                    ? (maleRate + femaleRate) / 2
                    : maleRate;
        const regRate = Number(meta.registration_fee_pct ?? 0);
        const cessRate = Number(meta.cess_pct ?? 0);

        const stampDuty = (val * rate) / 100;
        const regCharges = (val * regRate) / 100;
        const cess = (val * cessRate) / 100;
        const totalGovt = stampDuty + regCharges + cess;

        return {
            rate,
            regRate,
            cessRate,
            stampDuty: Math.round(stampDuty),
            regCharges: Math.round(regCharges),
            cess: Math.round(cess),
            totalGovt: Math.round(totalGovt),
            totalCost: Math.round(val + totalGovt),
        };
    }, [stampPropertyValue, selectedState, buyerGender, registryStates]);

    // --- 3. Rental Yield State ---
    const [yieldPrice, setYieldPrice] = useState(propertyPrice);
    const [monthlyRent, setMonthlyRent] = useState("");

    const rentalYieldResults = useMemo(() => {
        const price = Number(yieldPrice) || 0;
        const rent = Number(monthlyRent) || 0;
        if (price <= 0) return { annualRent: 0, grossYield: 0 };
        const annualRent = rent * 12;
        const grossYield = ((annualRent / price) * 100).toFixed(2);
        return { annualRent, grossYield };
    }, [yieldPrice, monthlyRent]);

    // --- 4. Affordability State ---
    const [monthlyIncome, setMonthlyIncome] = useState("");
    const [existingEmis, setExistingEmis] = useState("");
    const [affordRate, setAffordRate] = useState("");
    const [affordTenure, setAffordTenure] = useState("");

    const affordabilityResults = useMemo(() => {
        const inc = Number(monthlyIncome) || 0;
        const exist = Number(existingEmis) || 0;
        const maxEmi = inc * 0.5; // 50% FOIR
        const availableEmi = Math.max(0, maxEmi - exist);

        if (availableEmi <= 0) {
            return { availableEmi: 0, maxLoan: 0, estimatedBudget: 0 };
        }

        const r = (Number(affordRate) || 8.5) / 12 / 100;
        const n = (Number(affordTenure) || 20) * 12;
        const pow = Math.pow(1 + r, n);
        const maxLoan = Math.round((availableEmi * (pow - 1)) / (r * pow));
        const estimatedBudget = Math.round(maxLoan / 0.8); // 80% LTV

        return {
            availableEmi: Math.round(availableEmi),
            maxLoan,
            estimatedBudget,
        };
    }, [monthlyIncome, existingEmis, affordRate, affordTenure]);

    // --- 5. Indian Land Area Converter State ---
    const [areaInput, setAreaInput] = useState("");
    const [fromAreaUnit, setFromAreaUnit] = useState("sqft");

    const convertedAreaUnits = useMemo(() => {
        const val = Number(areaInput) || 0;
        if (val <= 0) {
            return { sqft: 0, vaar: 0, sqm: 0, guntha: 0, vigha: 0, acre: 0, hectare: 0 };
        }

        const toSqft = {
            sqft: 1.0,
            vaar: 9.0,
            sqm: 10.7639,
            guntha: 1089.0,
            vigha: 17424.0,
            acre: 43560.0,
            hectare: 107639.0,
        };

        const totalSqft = val * (toSqft[fromAreaUnit] || 1.0);

        return {
            sqft: Math.round(totalSqft * 100) / 100,
            vaar: Math.round((totalSqft / 9.0) * 100) / 100,
            sqm: Math.round((totalSqft / 10.7639) * 100) / 100,
            guntha: Math.round((totalSqft / 1089.0) * 1000) / 1000,
            vigha: Math.round((totalSqft / 17424.0) * 1000) / 1000,
            acre: Math.round((totalSqft / 43560.0) * 10000) / 10000,
            hectare: Math.round((totalSqft / 107639.0) * 10000) / 10000,
        };
    }, [areaInput, fromAreaUnit]);

    const formatCurrency = (amount) => formatLocaleCurrency(amount);

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0 bg-card text-card-foreground rounded-2xl shadow-card border border-border">
                {/* Header */}
                <div className="bg-gradient-to-r from-primary/95 to-primary p-6 text-primary-foreground flex justify-between items-center rounded-t-2xl">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-white/10 rounded-xl backdrop-blur-sm">
                            <FaCalculator className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <DialogTitle className="text-xl font-bold text-white">
                                Real Estate Financial Calculators
                            </DialogTitle>
                            <DialogDescription className="text-white/80 text-xs mt-0.5">
                                Accurate mathematical projections for Indian property investments
                            </DialogDescription>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        aria-label="Close"
                        className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        <AiOutlineClose className="w-5 h-5" />
                    </button>
                </div>

                {/* Tabs Bar */}
                <div className="flex overflow-x-auto border-b border-border bg-muted/50 px-6 pt-3 gap-4 text-sm font-medium">
                    <button
                        onClick={() => setActiveTab("emi")}
                        className={`pb-3 px-2 flex items-center gap-2 border-b-2 whitespace-nowrap transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                            activeTab === "emi"
                                ? "border-primary text-primary font-semibold"
                                : "border-transparent text-muted-foreground hover:text-foreground"
                        }`}
                    >
                        <FaMoneyBillWave className="w-4 h-4" />
                        <span>Home Loan EMI</span>
                    </button>
                    <button
                        onClick={() => setActiveTab("stamp-duty")}
                        className={`pb-3 px-2 flex items-center gap-2 border-b-2 whitespace-nowrap transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                            activeTab === "stamp-duty"
                                ? "border-primary text-primary font-semibold"
                                : "border-transparent text-muted-foreground hover:text-foreground"
                        }`}
                    >
                        <FaBalanceScale className="w-4 h-4" />
                        <span>Stamp Duty & Registration</span>
                    </button>
                    <button
                        onClick={() => setActiveTab("rental-yield")}
                        className={`pb-3 px-2 flex items-center gap-2 border-b-2 whitespace-nowrap transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                            activeTab === "rental-yield"
                                ? "border-primary text-primary font-semibold"
                                : "border-transparent text-muted-foreground hover:text-foreground"
                        }`}
                    >
                        <FaPercent className="w-4 h-4" />
                        <span>Rental Yield</span>
                    </button>
                    <button
                        onClick={() => setActiveTab("affordability")}
                        className={`pb-3 px-2 flex items-center gap-2 border-b-2 whitespace-nowrap transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                            activeTab === "affordability"
                                ? "border-primary text-primary font-semibold"
                                : "border-transparent text-muted-foreground hover:text-foreground"
                        }`}
                    >
                        <FaHome className="w-4 h-4" />
                        <span>Affordability (FOIR)</span>
                    </button>
                    <button
                        onClick={() => setActiveTab("area-converter")}
                        className={`pb-3 px-2 flex items-center gap-2 border-b-2 whitespace-nowrap transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                            activeTab === "area-converter"
                                ? "border-primary text-primary font-semibold"
                                : "border-transparent text-muted-foreground hover:text-foreground"
                        }`}
                    >
                        <FaCalculator className="w-4 h-4" />
                        <span>Land Area Converter</span>
                    </button>
                </div>

                {/* Body Content */}
                <div className="p-6">
                    {/* TAB 1: HOME LOAN EMI */}
                    {activeTab === "emi" && (
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                            {/* Sliders Form */}
                            <div className="md:col-span-7 space-y-5">
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-muted-foreground font-medium">Loan Amount</span>
                                        <span className="font-bold text-foreground">{formatCurrency(loanAmount)}</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="100000"
                                        max="50000000"
                                        step="100000"
                                        value={loanAmount}
                                        onChange={(e) => setLoanAmount(Number(e.target.value))}
                                        className="w-full accent-primary cursor-pointer"
                                    />
                                    <div className="flex justify-between text-xs text-muted-foreground mt-1">
                                        <span>₹1 Lakh</span>
                                        <span>₹5 Crore</span>
                                    </div>
                                </div>

                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-muted-foreground font-medium">Interest Rate (p.a.)</span>
                                        <span className="font-bold text-foreground">{interestRate}%</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="6.5"
                                        max="15.0"
                                        step="0.1"
                                        value={interestRate}
                                        onChange={(e) => setInterestRate(Number(e.target.value))}
                                        className="w-full accent-primary cursor-pointer"
                                    />
                                    <div className="flex justify-between text-xs text-muted-foreground mt-1">
                                        <span>6.5%</span>
                                        <span>15.0%</span>
                                    </div>
                                </div>

                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-muted-foreground font-medium">Loan Tenure</span>
                                        <span className="font-bold text-foreground">{tenureYears} Years</span>
                                    </div>
                                    <input
                                        type="range"
                                        min="1"
                                        max="30"
                                        step="1"
                                        value={tenureYears}
                                        onChange={(e) => setTenureYears(Number(e.target.value))}
                                        className="w-full accent-primary cursor-pointer"
                                    />
                                    <div className="flex justify-between text-xs text-muted-foreground mt-1">
                                        <span>1 Year</span>
                                        <span>30 Years</span>
                                    </div>
                                </div>
                            </div>

                            {/* Summary Card */}
                            <div className="md:col-span-5 bg-muted/50 p-5 rounded-2xl border border-border flex flex-col justify-between">
                                <div>
                                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                        Monthly Home Loan EMI
                                    </span>
                                    <div className="text-3xl font-extrabold text-primary mt-1">
                                        {formatCurrency(emiResults.emi)}
                                    </div>

                                    {/* Breakdown Bar */}
                                    <div className="mt-4">
                                        <div className="h-3 w-full bg-muted rounded-full overflow-hidden flex">
                                            <div
                                                style={{ width: `${emiResults.principalPct}%` }}
                                                className="bg-primary"
                                                title={`Principal: ${emiResults.principalPct}%`}
                                            />
                                            <div
                                                style={{ width: `${emiResults.interestPct}%` }}
                                                className="bg-amber-500"
                                                title={`Interest: ${emiResults.interestPct}%`}
                                            />
                                        </div>
                                        <div className="flex justify-between text-xs mt-2">
                                            <span className="flex items-center gap-1 text-muted-foreground">
                                                <span className="w-2.5 h-2.5 rounded-full bg-primary inline-block" />
                                                <span>Principal ({emiResults.principalPct}%)</span>
                                            </span>
                                            <span className="flex items-center gap-1 text-muted-foreground">
                                                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                                                <span>Interest ({emiResults.interestPct}%)</span>
                                            </span>
                                        </div>
                                    </div>

                                    <div className="mt-5 space-y-2 text-sm border-t border-border pt-4">
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">Total Interest Payable:</span>
                                            <span className="font-semibold text-foreground">
                                                {formatCurrency(emiResults.totalInterest)}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">Total Payment (P + I):</span>
                                            <span className="font-semibold text-foreground">
                                                {formatCurrency(emiResults.totalPayment)}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <Button
                                    variant="outline"
                                    onClick={() => setShowAmortization(!showAmortization)}
                                    className="w-full mt-4 text-xs font-medium rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    {showAmortization ? "Hide Amortization Table" : "View Amortization Schedule"}
                                </Button>
                            </div>

                            {/* Full Amortization Schedule */}
                            {showAmortization && (
                                <div className="md:col-span-12 mt-4 border border-border rounded-2xl overflow-x-auto max-h-60">
                                    <table className="w-full text-xs text-start">
                                        <thead className="bg-muted font-semibold text-foreground sticky top-0">
                                            <tr>
                                                <th className="p-2.5">Year</th>
                                                <th className="p-2.5">Principal Paid</th>
                                                <th className="p-2.5">Interest Paid</th>
                                                <th className="p-2.5">Total Payment</th>
                                                <th className="p-2.5">Balance</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-border">
                                            {emiResults.schedule.map((row) => (
                                                <tr key={row.year} className="hover:bg-muted/40">
                                                    <td className="p-2.5 font-medium text-foreground">Year {row.year}</td>
                                                    <td className="p-2.5 text-primary">{formatCurrency(row.principal)}</td>
                                                    <td className="p-2.5 text-amber-600 dark:text-amber-400">{formatCurrency(row.interest)}</td>
                                                    <td className="p-2.5 font-medium text-foreground">{formatCurrency(row.total)}</td>
                                                    <td className="p-2.5 text-muted-foreground">{formatCurrency(row.balance)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}

                    {/* TAB 2: STAMP DUTY & REGISTRATION */}
                    {activeTab === "stamp-duty" && (
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                            <div className="md:col-span-7 space-y-5">
                                <div>
                                    <label className="block text-sm font-medium text-foreground mb-1">
                                        Property Agreement Value
                                    </label>
                                    <input
                                        type="number"
                                        value={stampPropertyValue}
                                        onChange={(e) => setStampPropertyValue(e.target.value === "" ? "" : Number(e.target.value))}
                                        className="w-full px-3 py-2 bg-background border border-input rounded-xl font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-foreground mb-1">
                                            State
                                        </label>
                                        <select
                                            value={selectedState}
                                            disabled={statesLoading}
                                            onChange={(e) => setSelectedState(e.target.value)}
                                            className="w-full px-3 py-2 bg-background text-foreground border border-input rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
                                        >
                                            <option value="">
                                                {statesLoading ? "Loading states..." : "Select State"}
                                            </option>
                                            {registryStates.map((st) => (
                                                <option key={st.name} value={st.name}>
                                                    {st.name}
                                                </option>
                                            ))}
                                        </select>
                                        {statesError && (
                                            <p className="mt-1 text-[11px] text-destructive">{statesError}</p>
                                        )}
                                        {!statesLoading && !statesError && registryStates.length === 0 && (
                                            <p className="mt-1 text-[11px] text-muted-foreground">No states available.</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-foreground mb-1">
                                            Buyer Gender
                                        </label>
                                        <select
                                            value={buyerGender}
                                            onChange={(e) => setBuyerGender(e.target.value)}
                                            className="w-full px-3 py-2 bg-background text-foreground border border-input rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        >
                                            <option value="MALE">Male</option>
                                            <option value="FEMALE">Female (Concession)</option>
                                            <option value="JOINT">Joint</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <div className="md:col-span-5 bg-muted/50 p-5 rounded-2xl border border-border">
                                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                    Total Government Charges
                                </span>
                                <div className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                                    {formatCurrency(stampDutyResults.totalGovt)}
                                </div>

                                <div className="mt-5 space-y-2.5 text-sm border-t border-border pt-4">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Stamp Duty ({stampDutyResults.rate}%):</span>
                                        <span className="font-semibold text-foreground">{formatCurrency(stampDutyResults.stampDuty)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Registration ({stampDutyResults.regRate}%):</span>
                                        <span className="font-semibold text-foreground">{formatCurrency(stampDutyResults.regCharges)}</span>
                                    </div>
                                    {stampDutyResults.cess > 0 && (
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">Metro / Local Cess ({stampDutyResults.cessRate}%):</span>
                                            <span className="font-semibold text-foreground">{formatCurrency(stampDutyResults.cess)}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between border-t border-border pt-3 text-base">
                                        <span className="font-bold text-foreground">Total Outlay:</span>
                                        <span className="font-bold text-primary">{formatCurrency(stampDutyResults.totalCost)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* TAB 3: RENTAL YIELD */}
                    {activeTab === "rental-yield" && (
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                            <div className="md:col-span-7 space-y-5">
                                <div>
                                    <label className="block text-sm font-medium text-foreground mb-1">
                                        Property Purchase Price
                                    </label>
                                    <input
                                        type="number"
                                        value={yieldPrice}
                                        onChange={(e) => setYieldPrice(Number(e.target.value))}
                                        className="w-full px-3 py-2 bg-background border border-input rounded-xl font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-foreground mb-1">
                                        Expected Monthly Rent
                                    </label>
                                    <input
                                        type="number"
                                        value={monthlyRent}
                                        onChange={(e) => setMonthlyRent(Number(e.target.value))}
                                        className="w-full px-3 py-2 bg-background border border-input rounded-xl font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    />
                                </div>
                            </div>

                            <div className="md:col-span-5 bg-muted/50 p-5 rounded-2xl border border-border flex flex-col justify-between">
                                <div>
                                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                        Gross Rental Yield
                                    </span>
                                    <div className="text-3xl font-extrabold text-purple-600 dark:text-purple-400 mt-1">
                                        {rentalYieldResults.grossYield}%
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-1">
                                        Indian metro average is typically between 2.5% and 4.2% per annum.
                                    </p>

                                    <div className="mt-5 space-y-2 text-sm border-t border-border pt-4">
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">Annual Rental Income:</span>
                                            <span className="font-semibold text-foreground">{formatCurrency(rentalYieldResults.annualRent)}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* TAB 4: AFFORDABILITY */}
                    {activeTab === "affordability" && (
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                            <div className="md:col-span-7 space-y-5">
                                <div>
                                    <label className="block text-sm font-medium text-foreground mb-1">
                                        Net Monthly Household Income
                                    </label>
                                    <input
                                        type="number"
                                        value={monthlyIncome}
                                        onChange={(e) => setMonthlyIncome(Number(e.target.value))}
                                        className="w-full px-3 py-2 bg-background border border-input rounded-xl font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-foreground mb-1">
                                        Existing Monthly Loan EMIs / Obligations
                                    </label>
                                    <input
                                        type="number"
                                        value={existingEmis}
                                        onChange={(e) => setExistingEmis(Number(e.target.value))}
                                        className="w-full px-3 py-2 bg-background border border-input rounded-xl font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    />
                                </div>
                            </div>

                            <div className="md:col-span-5 bg-muted/50 p-5 rounded-2xl border border-border">
                                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                    Maximum Property Budget
                                </span>
                                <div className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
                                    {formatCurrency(affordabilityResults.estimatedBudget)}
                                </div>
                                <p className="text-xs text-muted-foreground mt-1">
                                    Based on 50% FOIR (Fixed Obligation to Income Ratio) and 20% downpayment.
                                </p>

                                <div className="mt-5 space-y-2 text-sm border-t border-border pt-4">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Max Loan Eligibility:</span>
                                        <span className="font-semibold text-foreground">{formatCurrency(affordabilityResults.maxLoan)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Available Monthly EMI:</span>
                                        <span className="font-semibold text-foreground">{formatCurrency(affordabilityResults.availableEmi)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* TAB 5: INDIAN LAND AREA CONVERTER */}
                    {activeTab === "area-converter" && (
                        <div className="space-y-6">
                            <div className="bg-amber-500/10 p-4 rounded-2xl border border-amber-500/30">
                                <h3 className="text-sm font-bold text-amber-800 dark:text-amber-300 mb-1">
                                    Indian Land Area Unit Converter
                                </h3>
                                <p className="text-xs text-amber-700 dark:text-amber-300/90">
                                    Seamlessly convert between regional Indian land measurement units (Sq.Ft, Vaar, Guntha, Vigha, Sq.M & Acre).
                                </p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-foreground mb-1">
                                        Land Area Value
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={areaInput}
                                        onChange={(e) => setAreaInput(Number(e.target.value))}
                                        className="w-full px-3 py-2 bg-background border border-input rounded-xl font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-foreground mb-1">
                                        Input Unit
                                    </label>
                                    <select
                                        value={fromAreaUnit}
                                        onChange={(e) => setFromAreaUnit(e.target.value)}
                                        className="w-full px-3 py-2 border border-input rounded-xl font-semibold text-foreground bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    >
                                        <option value="vaar">Vaar (Sq. Yards - Gujarat/West India)</option>
                                        <option value="sqft">Sq. Ft (Square Feet)</option>
                                        <option value="guntha">Guntha (1,089 Sq.Ft / 121 Vaar)</option>
                                        <option value="vigha">Vigha (Gujarat: 17,424 Sq.Ft / 16 Guntha)</option>
                                        <option value="acre">Acre (43,560 Sq.Ft / 2.5 Vigha)</option>
                                        <option value="sqm">Sq. Meters</option>
                                        <option value="hectare">Hectare (2.471 Acre)</option>
                                    </select>
                                </div>
                            </div>

                            {/* Conversion Grid */}
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-2">
                                <div className="bg-card p-3 rounded-2xl border border-border text-center shadow-xs">
                                    <span className="text-xs font-semibold uppercase text-muted-foreground">Square Feet</span>
                                    <div className="text-lg font-bold text-foreground mt-1">
                                        {convertedAreaUnits.sqft.toLocaleString()}
                                    </div>
                                    <span className="text-[10px] text-muted-foreground">Sq.Ft</span>
                                </div>
                                <div className="bg-primary/10 p-3 rounded-2xl border border-primary/20 text-center shadow-xs">
                                    <span className="text-xs font-semibold uppercase text-primary">Vaar (Sq. Yards)</span>
                                    <div className="text-lg font-bold text-foreground mt-1">
                                        {convertedAreaUnits.vaar.toLocaleString()}
                                    </div>
                                    <span className="text-[10px] text-muted-foreground">1 Vaar = 9 Sq.Ft</span>
                                </div>
                                <div className="bg-purple-500/10 p-3 rounded-2xl border border-purple-500/20 text-center shadow-xs">
                                    <span className="text-xs font-semibold uppercase text-purple-600 dark:text-purple-400">Guntha</span>
                                    <div className="text-lg font-bold text-foreground mt-1">
                                        {convertedAreaUnits.guntha}
                                    </div>
                                    <span className="text-[10px] text-muted-foreground">121 Vaar</span>
                                </div>
                                <div className="bg-emerald-500/10 p-3 rounded-2xl border border-emerald-500/20 text-center shadow-xs">
                                    <span className="text-xs font-semibold uppercase text-emerald-600 dark:text-emerald-400">Vigha (Gujarat)</span>
                                    <div className="text-lg font-bold text-foreground mt-1">
                                        {convertedAreaUnits.vigha}
                                    </div>
                                    <span className="text-[10px] text-muted-foreground">16 Guntha</span>
                                </div>
                                <div className="bg-amber-500/10 p-3 rounded-2xl border border-amber-500/20 text-center shadow-xs">
                                    <span className="text-xs font-semibold uppercase text-amber-600 dark:text-amber-400">Acre</span>
                                    <div className="text-lg font-bold text-foreground mt-1">
                                        {convertedAreaUnits.acre}
                                    </div>
                                    <span className="text-[10px] text-muted-foreground">40 Guntha</span>
                                </div>
                                <div className="bg-muted/50 p-3 rounded-2xl border border-border text-center shadow-xs">
                                    <span className="text-xs font-semibold uppercase text-muted-foreground">Sq. Meters</span>
                                    <div className="text-lg font-bold text-foreground mt-1">
                                        {convertedAreaUnits.sqm.toLocaleString()}
                                    </div>
                                    <span className="text-[10px] text-muted-foreground">Sq.M</span>
                                </div>
                                <div className="bg-indigo-500/10 p-3 rounded-2xl border border-indigo-500/20 text-center shadow-xs col-span-2 sm:col-span-1">
                                    <span className="text-xs font-semibold uppercase text-indigo-600 dark:text-indigo-400">Hectare</span>
                                    <div className="text-lg font-bold text-foreground mt-1">
                                        {convertedAreaUnits.hectare}
                                    </div>
                                    <span className="text-[10px] text-muted-foreground">2.471 Acre</span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default FinancialCalculatorsModal;
