const CodeBlock = ({ code, language = "bash" }: { code: string; language?: string }) => {
  return (
    <div className="rounded-xl overflow-hidden border border-border my-6">
      <div className="flex items-center justify-between px-4 py-2 bg-muted border-b border-border">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="h-3 w-3 rounded-full bg-destructive/60" />
            <div className="h-3 w-3 rounded-full bg-accent/60" />
            <div className="h-3 w-3 rounded-full bg-primary/60" />
          </div>
          <span className="text-xs text-muted-foreground font-mono ml-2">{language}</span>
        </div>
        <button className="text-xs text-muted-foreground hover:text-foreground transition-colors font-mono">
          copy
        </button>
      </div>
      <pre className="bg-code p-4 overflow-x-auto">
        <code className="text-sm font-mono text-code-foreground leading-relaxed">{code}</code>
      </pre>
    </div>
  );
};

export default CodeBlock;
