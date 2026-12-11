import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { getProductsForAdmin, deleteProduct } from '../../services/productService'
import { Link } from 'react-router-dom'
import { formatMoney } from '../../utils/money'

function AdminProducts() {
  const { user } = useAuth()
  const [products, setProducts] = useState([])
  const [plan, setPlan] = useState(null)
  const [hidden, setHidden] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadProducts()
  }, [])

  async function loadProducts() {
    try {
      const data = await getProductsForAdmin(user.token)
      setProducts(data.products || [])
      setPlan(data.plan || null)
      setHidden(data.hidden || 0)
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this product?')) return
    await deleteProduct(id, user.token)
    loadProducts()
  }

  if (loading) return <p>Loading...</p>

  const limit = plan?.productLimit ?? null
  const atLimit = limit !== null && products.length >= limit

  return (
    <div>
      <div className="flex justify-between items-center mb-10 pt-30">
        <h2 className="text-2xl font-bold">Manage Products</h2>
        {atLimit ? (
          <Link to="/admin/billing" className="bg-gray-900 text-white px-4 py-2 rounded-md">
            Upgrade to add more
          </Link>
        ) : (
          <Link to="/admin/products/new" className="bg-blue-600 text-white px-4 py-2 rounded-md">
            + Add Product
          </Link>
        )}
      </div>

      {limit !== null && (
        <div className={`mb-6 rounded-lg border p-4 text-sm ${atLimit ? 'border-amber-200 bg-amber-50 text-amber-900' : 'border-gray-200 bg-white text-gray-700'}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>
              <b>{Math.min(products.length, limit)} of {limit}</b> products used on the {plan.name} plan.
            </span>
            <Link to="/admin/billing" className="font-semibold text-blue-700 hover:underline">
              {plan.id === 'free' ? 'See Basic and Pro' : 'Upgrade to Pro for unlimited'}
            </Link>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-100">
            <div className={`h-full ${atLimit ? 'bg-amber-500' : 'bg-blue-600'}`} style={{ width: `${Math.min(100, (products.length / limit) * 100)}%` }} />
          </div>
          {hidden > 0 && (
            <p className="mt-2">
              {hidden} product{hidden === 1 ? ' is' : 's are'} hidden from customers because your plan shows up to {limit}. Nothing is deleted:
              upgrade, or delete products you don't need and hidden ones come back.
            </p>
          )}
        </div>
      )}

      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b text-left">
            <th className="p-2">Name</th>
            <th className="p-2">Category</th>
            <th className="p-2">Price</th>
            <th className="p-2">Stock</th>
            <th className="p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p._id} className="border-b">
              <td className="p-2">
                {p.name}
                {p.hiddenByPlan && <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">Hidden: over plan limit</span>}
              </td>
              <td className="p-2 capitalize">{p.category}</td>
              <td className="p-2">{formatMoney(p.price)}</td>
              <td className="p-2">{p.stock}</td>
              <td className="p-2 flex gap-3">
                <Link to={`/admin/products/${p._id}/edit`} className="text-blue-600 hover:underline">
                  Edit
                </Link>
                <button onClick={() => handleDelete(p._id)} className="text-red-500 hover:underline">
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default AdminProducts