/** @type {import('tailwindcss').Config} */
module.exports = {
	darkMode: [
		"variant",
		[
			"&:where(.dark, .dark *)",
			"&:where([data-theme=\"dark\"], [data-theme=\"dark\"] *)"
		]
	],
	content: [
		"./pages/**/*.{js,ts,jsx,tsx,mdx}",
		"./src/**/*.{js,ts,jsx,tsx,mdx}"
	],
	theme: {
		container: {
			center: true,
			screens: {
				sm: '540px',
				md: '720px',
				lg: '960px',
				xl: '1140px',
				'2xl': '1320px',
				'3xl': '1640px'
			}
		},
		screens: {
			'2xs': '320px',
			'xs': '425px',
			'sm': '540px',
			'md': '720px',
			'lg': '960px',
			'xl': '1140px',
			'2xl': '1536px',
			'3xl': '1640px'
		},
		extend: {
			fontFamily: {
				sans: ['var(--font-sans)'],
				display: ['var(--font-display)'],
				mono: ['var(--font-mono)']
			},
			colors: {
				brand: {
					DEFAULT: 'hsl(var(--primary) / <alpha-value>)',
					dark: 'hsl(var(--primary-dark) / <alpha-value>)',
					light: 'hsl(var(--primary-light) / <alpha-value>)',
				},
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				primary: {
					DEFAULT: 'hsl(var(--primary))',
					foreground: 'hsl(var(--primary-foreground))'
				},
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))'
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))'
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))'
				},
				success: {
					DEFAULT: 'hsl(var(--success))',
					foreground: 'hsl(var(--success-foreground))',
					soft: 'var(--success-soft)'
				},
				warning: {
					DEFAULT: 'hsl(var(--warning))',
					foreground: 'hsl(var(--warning-foreground))',
					soft: 'var(--warning-soft)'
				},
				info: {
					DEFAULT: 'hsl(var(--info))',
					foreground: 'hsl(var(--info-foreground))',
					soft: 'var(--info-soft)'
				},
				danger: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))',
					soft: 'var(--danger-soft)'
				},
				surface: {
					DEFAULT: 'var(--card-bg-color)',
					elevated: 'var(--surface-elevated)',
					canvas: 'var(--primary-background)',
					border: 'var(--border-color)'
				},
				s29: {
					primary: 'var(--primary-color)',
					'primary-dark': 'var(--primary-color-dark)',
					'primary-light': 'var(--primary-color-light)',
					sell: 'var(--primary-sell)',
					rent: 'var(--primary-rent)',
					heading: 'var(--primary-text-color02)',
					body: 'var(--vuexy-body)',
					muted: 'var(--lead-color)'
				},
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				chart: {
					'1': 'hsl(var(--chart-1))',
					'2': 'hsl(var(--chart-2))',
					'3': 'hsl(var(--chart-3))',
					'4': 'hsl(var(--chart-4))',
					'5': 'hsl(var(--chart-5))'
				},
				sidebar: {
					DEFAULT: 'hsl(var(--sidebar-background))',
					foreground: 'hsl(var(--sidebar-foreground))',
					primary: 'hsl(var(--sidebar-primary))',
					'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
					accent: 'hsl(var(--sidebar-accent))',
					'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
					border: 'hsl(var(--sidebar-border))',
					ring: 'hsl(var(--sidebar-ring))'
				}
			},
			boxShadow: {
				'soft-xs': 'var(--shadow-xs)',
				'soft-sm': 'var(--shadow-sm)',
				'soft-md': 'var(--shadow-md)',
				'soft-lg': 'var(--shadow-lg)',
				card: 'var(--shadow-card)',
				'card-hover': 'var(--shadow-card-hover)',
				nav: 'var(--shadow-nav)',
				'focus-ring': 'var(--focus-ring)'
			},
			animation: {
				headerSlideDown: 'headerSlideDown 0.95s ease forwards',
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out'
			},
			keyframes: {
				headerSlideDown: {
					'0%': {
						transform: 'translateY(-100%)'
					},
					'100%': {
						transform: 'translateY(0)'
					}
				},
				'accordion-down': {
					from: {
						height: '0'
					},
					to: {
						height: 'var(--radix-accordion-content-height)'
					}
				},
				'accordion-up': {
					from: {
						height: 'var(--radix-accordion-content-height)'
					},
					to: {
						height: '0'
					}
				}
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)',
				xl: 'calc(var(--radius) + 4px)',
				'2xl': 'calc(var(--radius) + 8px)',
				card: 'var(--radius-card)',
				input: 'var(--radius-input)',
				button: 'var(--radius-button)'
			}
		}
	},
	plugins: [require("tailwindcss-animate")],
};
