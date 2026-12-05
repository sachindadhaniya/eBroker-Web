
const StepIndicator = ({ stepNumber, title, isActive = false, isCompleted = false, onClick= () => {} }) => {
    const getStepStyles = () => {
        if (isActive) {
            return {
                container: "bg-primary/10 rounded-xl p-4 hover:cursor-pointer transition-colors",
                number: "bg-primary text-primary-foreground rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0",
                numberText: "text-primary-foreground font-bold text-sm",
                title: "text-primary font-bold text-base"
            };
        } else {
            return {
                container: "bg-muted/50 rounded-xl p-4 hover:cursor-pointer hover:bg-muted transition-colors",
                number: "bg-muted-foreground/30 text-foreground rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0",
                numberText: "text-foreground font-bold text-sm",
                title: "text-muted-foreground font-bold text-base"
            };
        }
    };

    const styles = getStepStyles();

    return (
        <div className={styles.container} onClick={onClick}>
            <div className="flex items-center gap-4">
                <div className={styles.number}>
                    <span className={styles.numberText}>
                        {stepNumber.toString().padStart(2, "0")}
                    </span>
                </div>
                <h3 className={styles.title}>{title}</h3>
            </div>
        </div>
    );
};

export default StepIndicator;