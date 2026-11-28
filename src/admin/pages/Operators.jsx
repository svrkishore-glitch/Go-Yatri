import { useState, useEffect } from "react";
import AdminLayout from "../components/AdminLayout";
import CommonTable from "../components/CommonTable";
import FormModal from "../components/FormModal";
import StatusBadge from "../components/StatusBadge";
import {
  getAllOperators,
  createOperator,
  updateOperator,
  toggleOperatorStatus,
} from "../services/adminOperatorService";
import { useAuthStore } from "../../store/authStore";
import { Plus, Search, Shield } from "lucide-react";
import toast from "react-hot-toast";

export default function Operators() {
  const { user } = useAuthStore();
  const [operators, setOperators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingOperator, setEditingOperator] = useState(null);
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState(null);

  useEffect(() => {
    if (user?.uid) {
      loadOperators();
    }
  }, [user?.uid]);

  async function loadOperators() {
    if (!user?.uid) {
      console.warn("User not authenticated, skipping operator load");
      return;
    }
    
    try {
      setLoading(true);
      const data = await getAllOperators(user.uid);
      setOperators(data);
    } catch (error) {
      toast.error("Failed to load operators");
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(formData) {
    if (!user?.uid) {
      setFormError("User not authenticated");
      toast.error("Authentication required");
      return;
    }

    setFormError(null);
    setCreating(true);

    try {
      if (editingOperator) {
        // Update existing operator
        await updateOperator(editingOperator.id, formData, user.uid);
        setOperators(
          operators.map((o) =>
            o.id === editingOperator.id ? { ...o, ...formData } : o
          )
        );
        toast.success("Operator updated successfully");
      } else {
        // Create new operator
        const newOperator = await createOperator(formData, user.uid);
        setOperators([newOperator, ...operators]);
        toast.success("Operator created successfully");
      }
      setShowForm(false);
      setEditingOperator(null);
    } catch (error) {
      console.error(error);
      setFormError(error.message || "Failed to save operator");
      toast.error(error.message || "Failed to save operator");
    } finally {
      setCreating(false);
    }
  }

  async function handleToggleStatus(operator) {
    if (!user?.uid) {
      toast.error("Authentication required");
      return;
    }

    try {
      await toggleOperatorStatus(operator.id, !operator.isActive, user.uid);
      toast.success(operator.isActive ? "Operator disabled" : "Operator enabled");
      setOperators(
        operators.map((o) =>
          o.id === operator.id
            ? { ...o, isActive: !operator.isActive, status: !operator.isActive ? "active" : "disabled" }
            : o
        )
      );
    } catch (error) {
      toast.error("Failed to update status");
      console.error(error);
    }
  }

  const filteredOperators = operators.filter(
    (o) =>
      o.name?.toLowerCase().includes(search.toLowerCase()) ||
      o.email?.toLowerCase().includes(search.toLowerCase()) ||
      o.phone?.includes(search)
  );

  const columns = [
    {
      key: "name",
      label: "Operator",
      sortable: true,
      render: (value, row) => (
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 font-bold text-blue-600 rounded-full bg-blue-50 shrink-0">
            {row.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-bold text-gray-900">{row.name}</p>
            <p className="text-xs text-gray-500">ID: {row.id.substring(0, 8)}</p>
          </div>
        </div>
      ),
    },
    {
      key: "email",
      label: "Contact",
      render: (value, row) => (
        <div>
          <p className="font-medium text-gray-900">{value}</p>
          <p className="text-xs text-gray-500">{row.phone}</p>
        </div>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (value, row) => <StatusBadge status={row.status || "active"} />,
    },
    {
      key: "commissionRate",
      label: "Commission",
      render: (value) => <span className="font-bold text-gray-700">{value || 0}%</span>,
    },
    {
      key: "createdAt",
      label: "Joined",
      render: (value) => {
        if (!value) return "-";
        const date = value.toDate?.() || new Date(value);
        return new Date(date).toLocaleDateString();
      },
    },
  ];

  const rowActions = [
    {
      label: "Edit",
      variant: "default",
      onClick: (operator) => {
        setEditingOperator(operator);
        setShowForm(true);
      },
    },
    {
      label: operator => (operator.isActive ? "Disable" : "Enable"),
      variant: "default",
      onClick: handleToggleStatus,
    },
  ];

  const formFields = [
    {
      name: "name",
      label: "Full Name",
      type: "text",
      required: true,
      placeholder: "Enter operator name",
      defaultValue: editingOperator?.name || "",
      disabled: !!editingOperator, // Disable name editing
    },
    {
      name: "email",
      label: "Email Address",
      type: "email",
      required: true,
      placeholder: "operator@example.com",
      defaultValue: editingOperator?.email || "",
      disabled: !!editingOperator, // Disable email editing
    },
    {
      name: "phone",
      label: "Phone Number",
      type: "tel",
      required: true,
      placeholder: "+91 9876543210",
      defaultValue: editingOperator?.phone || "",
    },
    {
      name: "password",
      label: "Temporary Password",
      type: "password",
      required: !editingOperator,
      placeholder: "Min. 6 characters",
      helper: editingOperator ? "Leave empty to keep current password" : undefined,
    },
    {
      name: "commissionRate",
      label: "Commission Rate (%)",
      type: "number",
      required: true,
      placeholder: "e.g. 10",
      defaultValue: editingOperator?.commissionRate ?? 10,
      min: 0,
      max: 100,
      helper: "Admin share from original ticket price",
    },
  ];

  return (
    <AdminLayout>
      <div className="flex flex-col justify-between gap-4 mb-8 md:flex-row md:items-center">
        <div>
          <h2 className="text-2xl font-black text-gray-900">Operator Management</h2>
          <p className="mt-1 text-gray-500">Create and manage bus operators</p>
        </div>
        <div className="flex items-center w-full gap-3 md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search size={18} className="absolute text-gray-400 -translate-y-1/2 left-3 top-1/2" />
            <input
              type="text"
              placeholder="Search operators..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-sm font-medium"
            />
          </div>
          <button
            onClick={() => {
              setEditingOperator(null);
              setShowForm(true);
            }}
            className="px-4 py-2.5 bg-primary text-white rounded-xl font-bold text-sm hover:bg-primary-dark transition-colors flex items-center gap-2 whitespace-nowrap"
          >
            <Plus size={18} /> <span className="hidden sm:inline">Add Operator</span>
          </button>
        </div>
      </div>

      <CommonTable
        columns={columns}
        data={filteredOperators}
        loading={loading}
        isEmpty={filteredOperators.length === 0}
        emptyMessage="No operators found"
        rowActions={rowActions}
      />

      <FormModal
        isOpen={showForm}
        onClose={() => {
          setShowForm(false);
          setEditingOperator(null);
          setFormError(null);
        }}
        title={editingOperator ? "Edit Operator" : "Create New Operator"}
        subtitle={editingOperator ? "Update operator details" : "Add a new bus operator to the platform"}
        fields={formFields}
        onSubmit={handleSubmit}
        loading={creating}
        error={formError}
      />
    </AdminLayout>
  );
}

