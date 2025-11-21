/**
 * Financial calculation utilities for the tracker
 */

/**
 * Calculate simple interest
 * @param {number} principal - Principal amount
 * @param {number} rate - Interest rate (as decimal, e.g., 0.05 for 5%)
 * @param {number} time - Time period
 * @returns {number} Interest amount
 */
export const calculateSimpleInterest = (principal, rate, time) => {
    return principal * rate * time;
};

/**
 * Calculate compound interest
 * @param {number} principal - Principal amount
 * @param {number} rate - Interest rate (as decimal)
 * @param {number} time - Time period
 * @param {number} frequency - Compounding frequency per year
 * @returns {Object} Contains total amount and interest
 */
export const calculateCompoundInterest = (principal, rate, time, frequency = 1) => {
    const amount = principal * Math.pow(1 + rate / frequency, frequency * time);
    const interest = amount - principal;

    return {
        amount,
        interest
    };
};

/**
 * Calculate loan payment (EMI)
 * @param {number} principal - Loan amount
 * @param {number} rate - Annual interest rate (as decimal)
 * @param {number} tenure - Loan tenure in months
 * @returns {Object} Contains EMI, total payment, and total interest
 */
export const calculateLoanEMI = (principal, rate, tenure) => {
    const monthlyRate = rate / 12;
    const emi = (principal * monthlyRate * Math.pow(1 + monthlyRate, tenure)) /
        (Math.pow(1 + monthlyRate, tenure) - 1);

    const totalPayment = emi * tenure;
    const totalInterest = totalPayment - principal;

    return {
        emi,
        totalPayment,
        totalInterest
    };
};

/**
 * Calculate savings goal timeline
 * @param {number} targetAmount - Target savings amount
 * @param {number} monthlyContribution - Monthly savings amount
 * @param {number} annualRate - Annual interest rate (as decimal, optional)
 * @returns {Object} Contains months needed and final amount
 */
export const calculateSavingsTimeline = (targetAmount, monthlyContribution, annualRate = 0) => {
    if (monthlyContribution <= 0) return { months: Infinity, finalAmount: 0 };

    if (annualRate === 0) {
        const months = Math.ceil(targetAmount / monthlyContribution);
        const finalAmount = months * monthlyContribution;
        return { months, finalAmount };
    }

    // With compound interest calculation
    const monthlyRate = annualRate / 12;
    let months = 0;
    let currentAmount = 0;

    while (currentAmount < targetAmount && months < 1200) { // Max 100 years
        months++;
        currentAmount = currentAmount * (1 + monthlyRate) + monthlyContribution;
    }

    return {
        months,
        finalAmount: currentAmount
    };
};

/**
 * Calculate retirement corpus needed
 * @param {number} monthlyExpense - Current monthly expense
 * @param {number} inflationRate - Annual inflation rate (as decimal)
 * @param {number} yearsToRetirement - Years until retirement
 * @param {number} withdrawalRate - Annual withdrawal rate (as decimal, default 4%)
 * @returns {Object} Contains corpus needed and monthly expense at retirement
 */
export const calculateRetirementCorpus = (monthlyExpense, inflationRate, yearsToRetirement, withdrawalRate = 0.04) => {
    // Calculate monthly expense at retirement
    const futureMonthlyExpense = monthlyExpense * Math.pow(1 + inflationRate, yearsToRetirement);
    const annualExpenseAtRetirement = futureMonthlyExpense * 12;

    // Calculate corpus needed (4% rule or specified withdrawal rate)
    const corpusNeeded = annualExpenseAtRetirement / withdrawalRate;

    return {
        corpusNeeded,
        futureMonthlyExpense,
        annualExpenseAtRetirement
    };
};

/**
 * Calculate debt payoff timeline
 * @param {number} currentBalance - Current debt balance
 * @param {number} interestRate - Annual interest rate (as decimal)
 * @param {number} monthlyPayment - Monthly payment amount
 * @returns {Object} Contains months to payoff and total interest
 */
export const calculateDebtPayoff = (currentBalance, interestRate, monthlyPayment) => {
    if (monthlyPayment <= 0) return { months: Infinity, totalInterest: Infinity };

    const monthlyRate = interestRate / 12;
    let balance = currentBalance;
    let totalInterest = 0;
    let months = 0;

    while (balance > 0 && months < 1200) { // Max 100 years
        months++;
        const interestPayment = balance * monthlyRate;
        const principalPayment = Math.min(monthlyPayment - interestPayment, balance);

        totalInterest += interestPayment;
        balance -= principalPayment;

        if (monthlyPayment <= interestPayment) {
            // Payment doesn't cover interest, debt will never be paid off
            return { months: Infinity, totalInterest: Infinity };
        }
    }

    return { months, totalInterest };
};

/**
 * Calculate investment return
 * @param {number} initialInvestment - Initial investment amount
 * @param {number} monthlyContribution - Monthly contribution
 * @param {number} annualReturn - Annual return rate (as decimal)
 * @param {number} years - Investment period in years
 * @returns {Object} Contains final value and total contributions
 */
export const calculateInvestmentReturn = (initialInvestment, monthlyContribution, annualReturn, years) => {
    const months = years * 12;
    const monthlyRate = annualReturn / 12;

    let value = initialInvestment;
    let totalContributions = initialInvestment;

    for (let i = 0; i < months; i++) {
        value = value * (1 + monthlyRate) + monthlyContribution;
        totalContributions += monthlyContribution;
    }

    const totalReturn = value - totalContributions;
    const returnPercentage = totalContributions > 0 ? (totalReturn / totalContributions) * 100 : 0;

    return {
        finalValue: value,
        totalContributions,
        totalReturn,
        returnPercentage
    };
};

/**
 * Calculate budget utilization percentage
 * @param {number} spent - Amount spent
 * @param {number} budget - Budget amount
 * @returns {Object} Contains percentage and status
 */
export const calculateBudgetUtilization = (spent, budget) => {
    if (budget === 0) {
        return {
            percentage: 0,
            status: 'no-budget',
            remaining: 0,
            overBudget: 0
        };
    }

    const percentage = Math.min((spent / budget) * 100, 100);
    const remaining = Math.max(budget - spent, 0);
    const overBudget = Math.max(spent - budget, 0);

    let status;
    if (percentage >= 100) {
        status = 'over-budget';
    } else if (percentage >= 80) {
        status = 'near-budget';
    } else if (percentage >= 50) {
        status = 'moderate';
    } else {
        status = 'under-budget';
    }

    return {
        percentage,
        status,
        remaining,
        overBudget
    };
};

/**
 * Calculate savings rate
 * @param {number} income - Total income
 * @param {number} expenses - Total expenses
 * @returns {Object} Contains savings rate and amount
 */
export const calculateSavingsRate = (income, expenses) => {
    const savings = Math.max(income - expenses, 0);
    const rate = income > 0 ? (savings / income) * 100 : 0;

    return {
        savingsAmount: savings,
        savingsRate: rate
    };
};

/**
 * Calculate debt-to-income ratio
 * @param {number} totalDebtPayments - Monthly debt payments
 * @param {number} monthlyIncome - Monthly gross income
 * @returns {Object} Contains ratio and status
 */
export const calculateDebtToIncomeRatio = (totalDebtPayments, monthlyIncome) => {
    const ratio = monthlyIncome > 0 ? (totalDebtPayments / monthlyIncome) * 100 : 0;

    let status;
    if (ratio <= 20) {
        status = 'excellent';
    } else if (ratio <= 36) {
        status = 'good';
    } else if (ratio <= 43) {
        status = 'fair';
    } else if (ratio <= 50) {
        status = 'poor';
    } else {
        status = 'critical';
    }

    return {
        ratio,
        status
    };
};

/**
 * Calculate emergency fund adequacy
 * @param {number} emergencyFund - Current emergency fund amount
 * @param {number} monthlyExpenses - Monthly expenses
 * @param {number} targetMonths - Target months of expenses (default 6)
 * @returns {Object} Contains months covered and adequacy status
 */
export const calculateEmergencyFundAdequacy = (emergencyFund, monthlyExpenses, targetMonths = 6) => {
    const monthsCovered = monthlyExpenses > 0 ? emergencyFund / monthlyExpenses : 0;
    const targetAmount = monthlyExpenses * targetMonths;
    const adequacyPercentage = targetAmount > 0 ? (emergencyFund / targetAmount) * 100 : 0;

    let status;
    if (monthsCovered >= targetMonths) {
        status = 'excellent';
    } else if (monthsCovered >= targetMonths * 0.75) {
        status = 'good';
    } else if (monthsCovered >= targetMonths * 0.5) {
        status = 'fair';
    } else if (monthsCovered >= targetMonths * 0.25) {
        status = 'poor';
    } else {
        status = 'critical';
    }

    return {
        monthsCovered,
        targetAmount,
        adequacyPercentage,
        status
    };
};

/**
 * Calculate net worth
 * @param {Array} assets - Array of asset objects { amount, type }
 * @param {Array} liabilities - Array of liability objects { amount, type }
 * @returns {Object} Contains net worth and breakdown
 */
export const calculateNetWorth = (assets, liabilities) => {
    const totalAssets = assets.reduce((sum, asset) => sum + (parseFloat(asset.amount) || 0), 0);
    const totalLiabilities = liabilities.reduce((sum, liability) => sum + (parseFloat(liability.amount) || 0), 0);
    const netWorth = totalAssets - totalLiabilities;

    // Asset breakdown by type
    const assetBreakdown = {};
    assets.forEach(asset => {
        const type = asset.type || 'other';
        assetBreakdown[type] = (assetBreakdown[type] || 0) + (parseFloat(asset.amount) || 0);
    });

    // Liability breakdown by type
    const liabilityBreakdown = {};
    liabilities.forEach(liability => {
        const type = liability.type || 'other';
        liabilityBreakdown[type] = (liabilityBreakdown[type] || 0) + (parseFloat(liability.amount) || 0);
    });

    return {
        netWorth,
        totalAssets,
        totalLiabilities,
        assetBreakdown,
        liabilityBreakdown
    };
};

/**
 * Calculate financial independence number
 * @param {number} annualExpenses - Annual expenses
 * @param {number} withdrawalRate - Safe withdrawal rate (default 4% or 0.04)
 * @returns {number} Financial independence number
 */
export const calculateFinancialIndependenceNumber = (annualExpenses, withdrawalRate = 0.04) => {
    return annualExpenses / withdrawalRate;
};

/**
 * Calculate time to financial independence
 * @param {number} currentInvestments - Current investment value
 * @param {number} monthlySavings - Monthly savings amount
 * @param {number} annualReturn - Expected annual return (as decimal)
 * @param {number} fiNumber - Financial independence number
 * @returns {Object} Contains years needed and projection
 */
export const calculateTimeToFI = (currentInvestments, monthlySavings, annualReturn, fiNumber) => {
    if (currentInvestments >= fiNumber) {
        return { years: 0, alreadyFI: true };
    }

    const monthlyRate = annualReturn / 12;
    let value = currentInvestments;
    let years = 0;

    while (value < fiNumber && years < 100) {
        years++;
        for (let month = 0; month < 12; month++) {
            value = value * (1 + monthlyRate) + monthlySavings;
            if (value >= fiNumber) break;
        }
    }

    return {
        years,
        finalValue: value,
        alreadyFI: false
    };
};

/**
 * Calculate portfolio allocation
 * @param {Array} holdings - Array of holding objects { value, assetClass }
 * @returns {Object} Contains allocation percentages and breakdown
 */
export const calculatePortfolioAllocation = (holdings) => {
    const totalValue = holdings.reduce((sum, holding) => sum + (parseFloat(holding.value) || 0), 0);

    const allocation = {};
    const breakdown = {};

    holdings.forEach(holding => {
        const assetClass = holding.assetClass || 'other';
        const value = parseFloat(holding.value) || 0;
        const percentage = totalValue > 0 ? (value / totalValue) * 100 : 0;

        allocation[assetClass] = percentage;
        breakdown[assetClass] = {
            value,
            percentage
        };
    });

    return {
        totalValue,
        allocation,
        breakdown
    };
};

/**
 * Calculate average return
 * @param {Array} returns - Array of periodic returns (as decimals)
 * @returns {Object} Contains arithmetic mean, geometric mean, and annualized return
 */
export const calculateAverageReturn = (returns) => {
    if (returns.length === 0) {
        return { arithmeticMean: 0, geometricMean: 0, annualizedReturn: 0 };
    }

    // Arithmetic mean
    const arithmeticMean = returns.reduce((sum, ret) => sum + ret, 0) / returns.length;

    // Geometric mean (CAGR)
    const product = returns.reduce((prod, ret) => prod * (1 + ret), 1);
    const geometricMean = Math.pow(product, 1 / returns.length) - 1;

    // Annualized return (assuming monthly returns)
    const annualizedReturn = Math.pow(1 + geometricMean, 12) - 1;

    return {
        arithmeticMean,
        geometricMean,
        annualizedReturn
    };
};

/**
 * Calculate risk metrics
 * @param {Array} returns - Array of periodic returns (as decimals)
 * @param {number} riskFreeRate - Risk-free rate (as decimal, default 0)
 * @returns {Object} Contains volatility, Sharpe ratio, and max drawdown
 */
export const calculateRiskMetrics = (returns, riskFreeRate = 0) => {
    if (returns.length === 0) {
        return { volatility: 0, sharpeRatio: 0, maxDrawdown: 0 };
    }

    const meanReturn = returns.reduce((sum, ret) => sum + ret, 0) / returns.length;

    // Volatility (standard deviation)
    const variance = returns.reduce((sum, ret) => sum + Math.pow(ret - meanReturn, 2), 0) / returns.length;
    const volatility = Math.sqrt(variance * 12); // Annualized

    // Sharpe ratio
    const excessReturn = meanReturn * 12 - riskFreeRate; // Annualized
    const sharpeRatio = volatility > 0 ? excessReturn / volatility : 0;

    // Maximum drawdown
    let peak = 1;
    let maxDrawdown = 0;
    let cumulativeValue = 1;

    returns.forEach(ret => {
        cumulativeValue *= (1 + ret);
        if (cumulativeValue > peak) {
            peak = cumulativeValue;
        }
        const drawdown = (peak - cumulativeValue) / peak;
        if (drawdown > maxDrawdown) {
            maxDrawdown = drawdown;
        }
    });

    return {
        volatility,
        sharpeRatio,
        maxDrawdown
    };
};

/**
 * Calculate loan amortization schedule
 * @param {number} principal - Loan amount
 * @param {number} annualRate - Annual interest rate (as decimal)
 * @param {number} tenure - Loan tenure in months
 * @returns {Array} Array of payment objects
 */
export const calculateAmortizationSchedule = (principal, annualRate, tenure) => {
    const monthlyRate = annualRate / 12;
    const emi = (principal * monthlyRate * Math.pow(1 + monthlyRate, tenure)) /
        (Math.pow(1 + monthlyRate, tenure) - 1);

    const schedule = [];
    let balance = principal;

    for (let month = 1; month <= tenure; month++) {
        const interestPayment = balance * monthlyRate;
        const principalPayment = Math.min(emi - interestPayment, balance);
        balance -= principalPayment;

        schedule.push({
            month,
            payment: emi,
            principalPayment,
            interestPayment,
            balance: Math.max(balance, 0)
        });

        if (balance <= 0) break;
    }

    return schedule;
};

/**
 * Round to nearest multiple
 * @param {number} value - Value to round
 * @param {number} multiple - Multiple to round to
 * @returns {number} Rounded value
 */
export const roundToNearest = (value, multiple = 1000) => {
    return Math.round(value / multiple) * multiple;
};

/**
 * Calculate percentage change
 * @param {number} oldValue - Original value
 * @param {number} newValue - New value
 * @returns {number} Percentage change
 */
export const calculatePercentageChange = (oldValue, newValue) => {
    if (oldValue === 0) return 0;
    return ((newValue - oldValue) / oldValue) * 100;
};

/**
 * Calculate growth rate
 * @param {number} initialValue - Starting value
 * @param {number} finalValue - Ending value
 * @param {number} periods - Number of periods
 * @returns {number} Compound annual growth rate
 */
export const calculateGrowthRate = (initialValue, finalValue, periods) => {
    if (initialValue <= 0 || periods <= 0) return 0;
    return Math.pow(finalValue / initialValue, 1 / periods) - 1;
};

export default {
    calculateSimpleInterest,
    calculateCompoundInterest,
    calculateLoanEMI,
    calculateSavingsTimeline,
    calculateRetirementCorpus,
    calculateDebtPayoff,
    calculateInvestmentReturn,
    calculateBudgetUtilization,
    calculateSavingsRate,
    calculateDebtToIncomeRatio,
    calculateEmergencyFundAdequacy,
    calculateNetWorth,
    calculateFinancialIndependenceNumber,
    calculateTimeToFI,
    calculatePortfolioAllocation,
    calculateAverageReturn,
    calculateRiskMetrics,
    calculateAmortizationSchedule,
    roundToNearest,
    calculatePercentageChange,
    calculateGrowthRate
};
