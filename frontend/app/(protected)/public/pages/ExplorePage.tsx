import React from 'react'
import { darkTheme } from '@/app/components/themes/ThemeColors'
import ProfileCard from '@/app/components/ui/cards/explorecards/Ecard1'
import {profiles} from '@/app/data/Stackcarddata'
import VerticalScrollContainer from '@/app/components/ui/scroll/Vscroll'
import CompactProfileCard from '@/app/components/ui/cards/GridCard'
import CompactGrid from '@/app/components/ui/cards/CompatGridCard'
function ExplorePage() {
  return (
    
      <div className="container w-full">
        <VerticalScrollContainer className="py-6" maxHeight="h-screen" snap={false} >
       <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-4 lg:gap-6 px-0 pb-8">
      <CompactProfileCard
        name={profiles[0].name} 
        age={27}
        location="Lahore, Pakistan"
     
        image={profiles[0].image}
      />
      <CompactProfileCard
        name={profiles[0].name} 
        age={27}
        location="Lahore, Pakistan"
     
        image={profiles[0].image}
      />
      <CompactProfileCard
        name={profiles[0].name} 
        age={27}
        location="Lahore, Pakistan"
     
        image={profiles[0].image}
      />
      <CompactProfileCard
        name={profiles[0].name} 
        age={27}
        location="Lahore, Pakistan"
     
        image={profiles[0].image}
      />
      <CompactProfileCard
        name={profiles[0].name} 
        age={27}
        location="Lahore, Pakistan"
     
        image={profiles[0].image}
      />
      <CompactProfileCard
        name={profiles[1].name}
        age={24}
        location="Karachi, Pakistan"
        image={profiles[1].image}
      />
      <CompactProfileCard
        name={profiles[2].name}
        age={29}
        location="Islamabad, Pakistan"
        image={profiles[2].image}
      />
      <CompactProfileCard
        name={profiles[2].name}
        age={29}
        location="Islamabad, Pakistan"
        image={profiles[2].image}
      />
      <CompactProfileCard
        name={profiles[2].name}
        age={29}
        location="Islamabad, Pakistan"
        image={profiles[2].image}
      />
      <CompactProfileCard
        name={profiles[2].name}
        age={29}
        location="Islamabad, Pakistan"
        image={profiles[2].image}
      />
      <CompactProfileCard
        name={profiles[2].name}
        age={29}
        location="Islamabad, Pakistan"
        image={profiles[2].image}
      />
      <CompactProfileCard
        name={profiles[2].name}
        age={29}
        location="Islamabad, Pakistan"
        image={profiles[2].image}
      />
      <CompactProfileCard
        name={profiles[2].name}
        age={29}
        location="Islamabad, Pakistan"
        image={profiles[2].image}
      />
      <CompactProfileCard
        name={profiles[2].name}
        age={29}
        location="Islamabad, Pakistan"
        image={profiles[2].image}
      />
      <CompactProfileCard
        name={profiles[2].name}
        age={29}
        location="Islamabad, Pakistan"
        image={profiles[2].image}
      />
      </div>
      </VerticalScrollContainer> 
      </div>
   
  )
}

export default ExplorePage
