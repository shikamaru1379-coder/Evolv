import { useToastStore } from "@/store/toastStore"
import { X, CheckCircle, AlertCircle, Info } from "lucide-react"
import { cn } from "@/lib/utils"

export function Toaster() {
  const { toasts, removeToast } = useToastStore()

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={cn(
            "flex items-start gap-3 rounded-2xl p-4 shadow-lg min-w-[300px] max-w-[400px] animate-in slide-in-from-right-full",
            {
              "bg-card border border-border": toast.variant === "default",
              "bg-green-50 border border-green-200 dark:bg-green-950 dark:border-green-900": toast.variant === "success",
              "bg-red-50 border border-red-200 dark:bg-red-950 dark:border-red-900": toast.variant === "destructive",
            }
          )}
        >
          {toast.variant === "success" && (
            <CheckCircle className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
          )}
          {toast.variant === "destructive" && (
            <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
          )}
          {toast.variant === "default" && (
            <Info className="h-5 w-5 text-primary shrink-0 mt-0.5" />
          )}
          
          <div className="flex-1">
            {toast.title && (
              <p className="font-medium text-sm">{toast.title}</p>
            )}
            {toast.description && (
              <p className="text-sm text-muted-foreground mt-1">
                {toast.description}
              </p>
            )}
          </div>
          
          <button
            onClick={() => removeToast(toast.id)}
            className="shrink-0 p-1 hover:bg-black/5 rounded-full"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  )
}
