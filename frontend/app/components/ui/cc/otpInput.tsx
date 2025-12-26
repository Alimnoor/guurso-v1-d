import React from 'react'

type OTPInputProps = {
	length?: number // number of input boxes (max 6)
	value?: string
	onChange?: (value: string) => void
	onComplete?: (value: string) => void
	autoFocus?: boolean
	disabled?: boolean
	hasError?: boolean
	className?: string
	inputClassName?: string
	isNumeric?: boolean
	submitting?: boolean
	status?: 'idle' | 'success' | 'error'
}

export default function OTPInput({
	length = 6,
	value = '',
	onChange,
	onComplete,
	autoFocus = false,
	disabled = false,
	hasError = false,
	className = '',
	inputClassName = '',
	isNumeric = true,
	submitting = false,
	status = 'idle',
}: OTPInputProps) {
	const max = Math.min(Math.max(1, length), 6)
	const [values, setValues] = React.useState<string[]>(() => {
		const arr = Array.from({ length: max }, (_, i) => value[i] ?? '')
		return arr
	})
	const inputRefs = React.useRef<Array<HTMLInputElement | null>>([])
	const [shake, setShake] = React.useState(false)
	const [focusedIndex, setFocusedIndex] = React.useState<number | null>(null)

	React.useEffect(() => {
		// Sync external value
		if (value && value.length) {
			const arr = Array.from({ length: max }, (_, i) => value[i] ?? '')
			setValues(arr)
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [value, max])

	React.useEffect(() => {
		if (hasError || status === 'error') {
			setShake(true)
			const t = setTimeout(() => setShake(false), 480)
			return () => clearTimeout(t)
		}
	}, [hasError, status])

	const notifyChange = (next: string[]) => {
		const joined = next.join('')
		onChange?.(joined)
		if (next.every((c) => c !== '')) onComplete?.(joined)
	}

	const focusTo = (index: number) => {
		const ref = inputRefs.current[index]
		if (ref) ref.focus()
	}

	const handleInput = (e: React.ChangeEvent<HTMLInputElement>, idx: number) => {
		const raw = e.target.value
		const char = raw.slice(-1)
		if (isNumeric && char && !/^[0-9]$/.test(char)) return

		const next = [...values]
		next[idx] = char || ''
		setValues(next)
		notifyChange(next)

		if (char && idx < max - 1) focusTo(idx + 1)
	}

	const handleFocus = (idx: number) => {
		setFocusedIndex(idx)
	}

	const handleBlur = (idx: number) => {
		// small delay to allow click to move focus to next before clearing
		setTimeout(() => {
			if (document.activeElement !== inputRefs.current[idx]) setFocusedIndex(null)
		}, 10)
	}

	const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, idx: number) => {
		const key = e.key
		const target = e.currentTarget
		if (key === 'Backspace') {
			if (values[idx]) {
				const next = [...values]
				next[idx] = ''
				setValues(next)
				notifyChange(next)
				return
			}
			if (idx > 0) {
				focusTo(idx - 1)
			}
		} else if (key === 'ArrowLeft' && idx > 0) {
			focusTo(idx - 1)
		} else if (key === 'ArrowRight' && idx < max - 1) {
			focusTo(idx + 1)
		}
	}

	const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
		e.preventDefault()
		const pasted = e.clipboardData.getData('text').trim()
		if (!pasted) return
		const chars = pasted.split('').filter((c) => (isNumeric ? /^[0-9]$/.test(c) : true))
		const next = Array.from({ length: max }, (_, i) => chars[i] ?? '')
		setValues(next)
		notifyChange(next)
		// focus end
		const firstEmpty = next.findIndex((c) => c === '')
		if (firstEmpty === -1) focusTo(max - 1)
		else focusTo(firstEmpty)
	}

	return (
		<div className={`flex gap-2 justify-center ${className}`}>
			<style>{`
				@keyframes otp-shake {0%{transform:translateX(0)}20%{transform:translateX(-6px)}40%{transform:translateX(6px)}60%{transform:translateX(-4px)}80%{transform:translateX(4px)}100%{transform:translateX(0)}}
				.otp-shake { animation: otp-shake 420ms cubic-bezier(.36,.07,.19,.97); }
				@keyframes spin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
				.otp-spinner { border-top-color: transparent; border-radius: 50%; animation: spin 1s linear infinite }
			`}</style>

			{Array.from({ length: max }, (_, i) => {
				const isFilled = !!values[i]
				const showError = status === 'error' || hasError
				const showSuccess = status === 'success'

				// Determine border and ring based on status
				const stateClasses = showError
					? 'border-red-400 ring-2 ring-red-100'
					: showSuccess
					? 'border-green-400 ring-2 ring-green-100'
					: 'border-gray-200 focus:ring-2 focus:ring-primary-200'

				if (submitting) {
					return (
						<div
							key={i}
							className={`h-12 w-12 sm:h-14 sm:w-14 rounded-lg border bg-white flex items-center justify-center ${stateClasses} ${shake ? 'otp-shake' : ''} ${inputClassName}`}
						>
							<div className="flex items-center justify-center">
								<div className={`h-4 w-4 border-2 otp-spinner ${showSuccess ? 'border-green-500' : showError ? 'border-red-500' : 'border-gray-300'}`} />
							</div>
						</div>
					)
				}
				return (
					<div key={i} className={`relative ${shake ? 'otp-shake' : ''}`}>
						<input
							ref={(el) => { inputRefs.current[i] = el }}
							type={isNumeric ? 'tel' : 'text'}
							inputMode={isNumeric ? 'numeric' : 'text'}
							pattern={isNumeric ? '[0-9]*' : undefined}
							maxLength={1}
							disabled={disabled}
							value={values[i] ?? ''}
							onChange={(e) => handleInput(e, i)}
							onKeyDown={(e) => handleKeyDown(e, i)}
							onPaste={handlePaste}
							onFocus={() => handleFocus(i)}
							onBlur={() => handleBlur(i)}
							aria-label={`OTP digit ${i + 1}`}
							className={`h-12 w-12 sm:h-14 sm:w-14 text-center text-lg rounded-lg border bg-white focus:outline-none transition-shadow duration-200 ease-out transform ${
								stateClasses
							} ${focusedIndex === i ? 'scale-105 shadow-lg' : 'hover:scale-[1.02]'} ${inputClassName}`}
							autoFocus={autoFocus && i === 0}
						/>

						{/* blinking caret for empty focused input */}
						{focusedIndex === i && !values[i] && !submitting && (
							<span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[50%] h-6 w-px bg-gray-600 animate-blink pointer-events-none sm:h-7" />
						)}
					</div>
				)
			})}
		</div>
	)
}

export type { OTPInputProps }
