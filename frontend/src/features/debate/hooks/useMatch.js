import { useContext } from "react";
import { MatchContext } from "../context/match.context";


export function useMatch(){
    const context = useContext(MatchContext);

    return context;
}