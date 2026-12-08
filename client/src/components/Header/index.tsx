import React from "react";

type Props = {
    name: string;
    buttonComponent?: React.ReactNode;
    isSmallText?: boolean;
};

const Header = ({ name, buttonComponent, isSmallText = false }: Props) => {
    return (
        <div className="mb-5 flex w-full items-center justify-between">
            <h1
                className={`${isSmallText ? "text-lg" : "text-2xl"} text-brand-900 font-semibold tracking-[-0.02em]`}
            >
                {name}
            </h1>
            {buttonComponent}
        </div>
    );
};

export default Header;
