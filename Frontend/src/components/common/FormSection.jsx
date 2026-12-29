const FormSection = ({ title, description, children }) => (
    <section className="space-y-4 rounded-xl border bg-card p-4 shadow-sm sm:p-6">
        <div className="border-b pb-3">
            <h2 className="text-lg font-semibold">{title}</h2>
            {description && (
                <p className="mt-1 text-sm text-muted-foreground">
                    {description}
                </p>
            )}
        </div>
        {children}
    </section>
)

export default FormSection
