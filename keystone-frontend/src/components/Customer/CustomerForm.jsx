import { useState } from "react";

function CustomerForm({ onSave, editingCustomer, onCancel }) {
    const [name, setName] = useState(editingCustomer?.name || "");
    const [email, setEmail] = useState(editingCustomer?.email || "");
    const [phone, setPhone] = useState(editingCustomer?.phone || "");
    const [address, setAddress] = useState(editingCustomer?.address || "");
    const [saving, setSaving] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!name.trim()) {
            alert("Name is required");
            return;
        }

        if (!email.trim()) {
            alert("Email is required");
            return;
        }

        const customer = {
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
            address: address.trim(),
        };

        try {
            setSaving(true);

            await onSave(customer);

            // Clear only after creating a new customer.
            if (!editingCustomer) {
                setName("");
                setEmail("");
                setPhone("");
                setAddress("");
            }
        } catch (error) {
            console.error("Customer save error:", error);
        } finally {
            setSaving(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="customer-form">

            <h3>
                {editingCustomer
                    ? "Update Customer"
                    : "Add Customer"}
            </h3>

            <div className="field">
                <label>Name</label>

                <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter customer name"
                    disabled={saving}
                />
            </div>

            <div className="field">
                <label>Email</label>

                <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter email"
                    disabled={saving}
                />
            </div>

            <div className="field">
                <label>Phone</label>

                <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Enter phone number"
                    disabled={saving}
                />
            </div>

            <div className="field">
                <label>Address</label>

                <textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Enter address"
                    disabled={saving}
                />
            </div>

            <button
                type="submit"
                disabled={saving}
            >
                {saving
                    ? "Saving..."
                    : editingCustomer
                        ? "Update Customer"
                        : "Add Customer"}
            </button>

            {editingCustomer && (
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={saving}
                >
                    Cancel
                </button>
            )}

        </form>
    );
}

export default CustomerForm;

