export default function SettingsPage() {
  return (
    <div className="p-8 max-w-2xl">
      <h1 className="page-title mb-6">Settings</h1>
      <div className="card p-6 space-y-5">
        <div>
          <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-4">Company</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Company Name</label>
              <input defaultValue="Cleanfirst Restoration" className="form-input" />
            </div>
            <div>
              <label className="form-label">Website</label>
              <input defaultValue="cleanfirst.ca" className="form-input" />
            </div>
            <div>
              <label className="form-label">Phone</label>
              <input className="form-input" />
            </div>
            <div>
              <label className="form-label">Email</label>
              <input defaultValue="la@cleanfirst.ca" className="form-input" />
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-5">
          <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-4">Technicians</h2>
          <div className="space-y-2">
            {['Jake Morrison', 'Maria Santos', 'Tyler Brown', 'Priya Sharma'].map(name => (
              <div key={name} className="flex items-center justify-between py-2 px-3 bg-slate-50 rounded-lg">
                <span className="text-sm text-slate-700">{name}</span>
                <span className="text-xs text-slate-400">Active</span>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-2">
          <button className="btn-primary">Save Settings</button>
        </div>
      </div>
    </div>
  )
}
