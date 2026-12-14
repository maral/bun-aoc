# How I solved it?

I had to print out the graph, and for that I used [GraphvizOnline](https://dreampuf.github.io/GraphvizOnline). I am keeping this here to find it in the later years, as I keep forgetting the tool and how to use it. So here is an example with the most important bits and bobs.

```txt
strict graph G {
    SHOVEL -- F [label="mid SHOVEL"]
    SHOVEL -- C [label="mid SHOVEL"]
    F -- SHOVEL [label="mid SHOVEL"]
    F -- C [label="mid SHOVEL"]
    F -- XXF
    C -- D
    C -- SHOVEL [label="mid SHOVEL"]
    C -- F [label="mid SHOVEL"]
    XXF -- F
    D -- C [label="-91,60"]
    D -- E [label="mid D"]
    D -- B [label="mid D"]
    E -- XXE
    E -- D [label="mid D"]
    E -- B [label="mid D"]
    B -- A
    B -- D [label="mid D"]
    B -- E [label="mid D"]
    XXE -- E
    A -- XXA
    A -- B [label="17,-161"]
    XXA -- A
    SHOVEL [style=filled fillcolor=red]
    F [style=filled fillcolor=red]
    C [style=filled fillcolor=red]
    XXF [style=filled fillcolor=red]
    D [style=filled fillcolor=red]
    E [style=filled fillcolor=red]
    B [style=filled fillcolor=red]
    XXE [style=filled fillcolor=red]
    A [style=filled fillcolor=red]
    XXA [style=filled fillcolor=red]
}
```
