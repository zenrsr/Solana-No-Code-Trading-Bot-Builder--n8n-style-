import { Link } from 'react-router-dom'
import { Button } from '../components/ui/button'
import { getAuthToken } from '../lib/https'

const Landing = () => {
    const isAuthenticated = !!getAuthToken()

    return (
        <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
            {/* Header */}
            <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
                <div className="container mx-auto px-4 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                            <svg className="w-5 h-5 text-primary-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                        </div>
                        <span className="font-bold text-xl">TradingFlow</span>
                    </div>
                    <nav className="flex items-center gap-4">
                        {isAuthenticated ? (
                            <Button asChild>
                                <Link to="/dashboard">Dashboard</Link>
                            </Button>
                        ) : (
                            <>
                                <Button variant="ghost" asChild>
                                    <Link to="/auth">Sign In</Link>
                                </Button>
                                <Button asChild>
                                    <Link to="/auth">Get Started</Link>
                                </Button>
                            </>
                        )}
                    </nav>
                </div>
            </header>

            {/* Hero Section */}
            <main className="container mx-auto px-4 py-20">
                <div className="max-w-4xl mx-auto text-center space-y-8">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                        </span>
                        Now supporting Lighter, Hyperliquid & Backpack
                    </div>

                    <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
                        Build Trading Bots
                        <span className="block text-primary">Without Code</span>
                    </h1>

                    <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                        Create automated trading strategies using a visual drag-and-drop interface.
                        Connect to your favorite exchanges and let your bots work for you 24/7.
                    </p>

                    <div className="flex items-center justify-center gap-4">
                        <Button size="lg" asChild className="text-lg px-8">
                            <Link to={isAuthenticated ? "/dashboard" : "/auth"}>
                                {isAuthenticated ? "Open Dashboard" : "Start Building →"}
                            </Link>
                        </Button>
                        <Button size="lg" variant="outline" asChild className="text-lg px-8">
                            <Link to="/create-workflow">Try Demo</Link>
                        </Button>
                    </div>
                </div>

                {/* Features Grid */}
                <div className="grid md:grid-cols-3 gap-6 mt-24 max-w-5xl mx-auto">
                    <FeatureCard
                        icon={
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
                            </svg>
                        }
                        title="Visual Builder"
                        description="Drag and drop nodes to create complex trading strategies without writing a single line of code."
                    />
                    <FeatureCard
                        icon={
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        }
                        title="24/7 Execution"
                        description="Your bots run continuously, executing trades based on your configured triggers and conditions."
                    />
                    <FeatureCard
                        icon={
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                            </svg>
                        }
                        title="Secure & Reliable"
                        description="Your API keys are encrypted and your workflows are executed in a secure, isolated environment."
                    />
                </div>

                {/* Supported Exchanges */}
                <div className="mt-24 text-center">
                    <p className="text-sm text-muted-foreground mb-6">SUPPORTED EXCHANGES</p>
                    <div className="flex items-center justify-center gap-12 flex-wrap">
                        <ExchangeLogo name="Lighter" />
                        <ExchangeLogo name="Hyperliquid" />
                        <ExchangeLogo name="Backpack" />
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="border-t mt-24">
                <div className="container mx-auto px-4 py-8 text-center text-sm text-muted-foreground">
                    <p>Built for traders who want to automate without complexity.</p>
                </div>
            </footer>
        </div>
    )
}

const FeatureCard = ({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) => (
    <div className="p-6 rounded-xl bg-card border hover:shadow-lg transition-shadow">
        <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-4">
            {icon}
        </div>
        <h3 className="font-semibold text-lg mb-2">{title}</h3>
        <p className="text-muted-foreground text-sm">{description}</p>
    </div>
)

const ExchangeLogo = ({ name }: { name: string }) => (
    <div className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
        <div className="w-8 h-8 rounded bg-muted flex items-center justify-center text-xs font-bold">
            {name[0]}
        </div>
        <span className="font-medium">{name}</span>
    </div>
)

export default Landing