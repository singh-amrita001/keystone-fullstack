function CustomerTable({
    customers,
    onEdit,
    onDelete,
    loading,
}) {
    return (
        <div className="customer-table">

            <h3>Customers</h3>

            {loading ? (
                <p>Loading customers...</p>
            ) : customers.length === 0 ? (
                <p>No customers found.</p>
            ) : (
                <div className="table-container">

                    <table>

                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Address</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>

                            {customers.map((customer) => (
                                <tr key={customer.id}>

                                    <td className="customer-id">
                                        #{customer.id}
                                    </td>

                                    <td>
                                        <div className="customer-name-cell">

                                            <div className="customer-avatar">
                                                {customer.name
                                                    ?.charAt(0)
                                                    ?.toUpperCase()}
                                            </div>

                                            <strong>
                                                {customer.name}
                                            </strong>

                                        </div>
                                    </td>

                                    <td>
                                        {customer.email}
                                    </td>

                                    <td>
                                        {customer.phone || "-"}
                                    </td>

                                    <td>
                                        {customer.address || "-"}
                                    </td>

                                    <td>
                                        <div className="action-buttons">

                                            <button
                                                className="edit-button"
                                                onClick={() =>
                                                    onEdit(customer)
                                                }
                                                disabled={loading}
                                            >
                                                Edit
                                            </button>

                                            <button
                                                className="delete-button"
                                                onClick={() =>
                                                    onDelete(customer.id)
                                                }
                                                disabled={loading}
                                            >
                                                Delete
                                            </button>

                                        </div>
                                    </td>

                                </tr>
                            ))}

                        </tbody>

                    </table>

                </div>
            )}

        </div>
    );
}

export default CustomerTable;
