/**
 * STATUS BADGE COMPONENT
 * Displays status with appropriate styling
 */

import React from "react";
import { CheckCircle2, XCircle, Clock, AlertCircle } from "lucide-react";

const statusConfig = {
  active: {
    bg: "bg-green-50",
    text: "text-green-700",
    border: "border-green-100",
    icon: CheckCircle2,
    label: "Active",
  },
  disabled: {
    bg: "bg-red-50",
    text: "text-red-700",
    border: "border-red-100",
    icon: XCircle,
    label: "Disabled",
  },
  blocked: {
    bg: "bg-red-50",
    text: "text-red-700",
    border: "border-red-100",
    icon: XCircle,
    label: "Blocked",
  },
  pending: {
    bg: "bg-yellow-50",
    text: "text-yellow-700",
    border: "border-yellow-100",
    icon: Clock,
    label: "Pending",
  },
  confirmed: {
    bg: "bg-green-50",
    text: "text-green-700",
    border: "border-green-100",
    icon: CheckCircle2,
    label: "Confirmed",
  },
  cancelled: {
    bg: "bg-gray-50",
    text: "text-gray-700",
    border: "border-gray-100",
    icon: XCircle,
    label: "Cancelled",
  },
  warning: {
    bg: "bg-orange-50",
    text: "text-orange-700",
    border: "border-orange-100",
    icon: AlertCircle,
    label: "Warning",
  },
};

export default function StatusBadge({ status, customLabel }) {
  const config = statusConfig[status?.toLowerCase()] || statusConfig.pending;
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${config.bg} ${config.text} border ${config.border}`}
    >
      <Icon size={14} />
      {customLabel || config.label}
    </span>
  );
}
