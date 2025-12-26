
   import { motion } from "framer-motion"; 
    export interface NopeProps {
      nopeOpacity: any;
      
      shouldExit: boolean;
      direction: any;
    }   
    export interface LikeProps {
      
      likeOpacity: any;
      shouldExit: boolean;
      direction: any;
    }   

   export const Nope = ({ nopeOpacity, shouldExit, direction }: NopeProps) => {
     return (
      <motion.div
            style={{ opacity: shouldExit ? (direction === "left" ? 1 : 0) : nopeOpacity }}
            className="absolute top-8 right-8 z-20"
            animate={{
              scale: shouldExit && direction === "left" ? [0.8, 1.2, 1] : 1,
            }}
            transition={{ duration: 0.3 }}
          >
            <div className="px-6 py-3 bg-red-500 rounded-full shadow-lg">
              <span className="text-white font-bold text-xl">NOPE</span>
            </div>
          </motion.div>
     );
   }
   export const Like =({ likeOpacity, shouldExit, direction }: LikeProps) => {
    return (
            <motion.div
        style={{ opacity: shouldExit ? (direction === "right" ? 1 : 0) : likeOpacity }}
        className="absolute top-8 left-8 z-20"
        animate={{
          scale: shouldExit && direction === "right" ? [0.8, 1.2, 1] : 1,
        }}
        transition={{ duration: 0.3 }}
      >
        <div className="px-6 py-3 bg-green-500 rounded-full shadow-lg">
          <span className="text-white font-bold text-xl">LIKE</span>
        </div>
        </motion.div>
        )
        }
       